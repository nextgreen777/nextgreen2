import { Router } from 'express';
import { storage } from '../storage';

const webhookRouter = Router();

// Mapeamento dos produtos Kirvano para planos internos
const KIRVANO_PLAN_MAPPING: Record<string, string> = {
  // Plano Mensal
  'plano-mensal': 'plan-monthly',
  'mensal': 'plan-monthly',
  'monthly': 'plan-monthly',
  
  // Plano Semestral  
  'plano-semestral': 'plan-semester',
  'semestral': 'plan-semester',
  'semester': 'plan-semester',
  'plano-anual': 'plan-semester', // Mapeando anual para semestral por enquanto
  'anual': 'plan-semester'
};

// Interface para o payload do Kirvano
interface KirvanoWebhookPayload {
  event: 'SALE_APPROVED' | 'SUBSCRIPTION_CANCELED' | 'SUBSCRIPTION_EXPIRED' | 'SUBSCRIPTION_RENEWED';
  event_description: string;
  checkout_id: string;
  sale_id: string;
  payment_method: string;
  total_price: string;
  type: 'ONE_TIME' | 'RECURRING';
  status: 'APPROVED' | 'CANCELED' | 'PENDING';
  created_at: string;
  customer: {
    name: string;
    document: string;
    email: string;
    phone_number: string;
  };
  payment: {
    method: string;
    brand: string;
    installments: number;
    finished_at?: string;
  };
  plan?: {
    name: string;
    charge_frequency: 'MONTHLY' | 'ANNUALLY' | 'WEEKLY';
    next_charge_date: string;
  };
  products: Array<{
    id: string;
    name: string;
    offer_id: string;
    offer_name: string;
    description: string;
    price: string;
    photo: string;
    is_order_bump: boolean;
  }>;
}

// Função para mapear produto para plano interno
function mapProductToPlan(products: KirvanoWebhookPayload['products'], planName?: string): string {
  // Primeiro, tenta usar o nome do plano se disponível
  if (planName) {
    const normalizedPlanName = planName.toLowerCase().replace(/\s+/g, '-');
    for (const key in KIRVANO_PLAN_MAPPING) {
      if (normalizedPlanName.includes(key)) {
        return KIRVANO_PLAN_MAPPING[key];
      }
    }
  }

  // Se não encontrou pelo nome do plano, analisa os produtos
  for (const product of products) {
    const productName = product.name.toLowerCase();
    const offerName = product.offer_name.toLowerCase();
    
    // Verifica por palavras-chave nos produtos
    if (productName.includes('mensal') || offerName.includes('mensal') || 
        productName.includes('monthly') || offerName.includes('monthly')) {
      return 'plan-monthly';
    }
    
    if (productName.includes('semestral') || offerName.includes('semestral') ||
        productName.includes('anual') || offerName.includes('anual') ||
        productName.includes('semester') || offerName.includes('annual')) {
      return 'plan-semester';
    }
  }
  
  // Default para plano mensal se não conseguir identificar
  return 'plan-monthly';
}

// Função para salvar compra pendente (sem criar usuário)
async function savePendingPurchase(payload: KirvanoWebhookPayload): Promise<void> {
  const planType = mapProductToPlan(payload.products, payload.plan?.name);
  
  // Calcula próxima data de cobrança se for recorrente
  let nextChargeDate = null;
  if (payload.type === 'RECURRING' && payload.plan?.next_charge_date) {
    nextChargeDate = new Date(payload.plan.next_charge_date);
  }
  
  const pendingPurchase = {
    customerEmail: payload.customer.email,
    customerName: payload.customer.name,
    customerDocument: payload.customer.document || null,
    customerPhone: payload.customer.phone_number || null,
    saleId: payload.sale_id,
    checkoutId: payload.checkout_id,
    totalPrice: payload.total_price,
    paymentMethod: payload.payment_method,
    planType: planType,
    purchaseType: payload.type,
    chargeFrequency: payload.plan?.charge_frequency || null,
    nextChargeDate: nextChargeDate,
    webhookData: payload as any,
  };
  
  await storage.createPendingPurchase(pendingPurchase);
  console.log(`[WEBHOOK] Pending purchase saved for: ${payload.customer.email} - Plan: ${planType}`);
}

// Webhook do Kirvano - Nova lógica: apenas salva compras pendentes
webhookRouter.post('/kirvano', async (req, res) => {
  try {
    const payload: KirvanoWebhookPayload = req.body;
    console.log(`[KIRVANO WEBHOOK] Received ${payload.event}:`, JSON.stringify(payload, null, 2));
    
    switch (payload.event) {
      case 'SALE_APPROVED':
        // Salva compra pendente para quando o usuário se cadastrar
        await savePendingPurchase(payload);
        console.log(`[WEBHOOK] Purchase saved for user registration: ${payload.customer.email}`);
        break;
        
      case 'SUBSCRIPTION_CANCELED':
      case 'SUBSCRIPTION_EXPIRED':
        // Busca se existe usuário registrado e remove plano
        const existingUser = await storage.getUserByEmail(payload.customer.email);
        if (existingUser) {
          await storage.updateUser(existingUser.id, {
            planId: null,
            planStartDate: null,
            planExpiresAt: null,
            requestsUsed: 0,
            cycleStartDate: null
          });
          console.log(`[WEBHOOK] Plan removed for existing user: ${existingUser.email}`);
        }
        break;
        
      case 'SUBSCRIPTION_RENEWED':
        // Busca se existe usuário registrado e renova plano
        const renewUser = await storage.getUserByEmail(payload.customer.email);
        if (renewUser) {
          const planType = mapProductToPlan(payload.products, payload.plan?.name);
          let expirationDate = new Date();
          if (payload.plan?.charge_frequency === 'MONTHLY') {
            expirationDate.setMonth(expirationDate.getMonth() + 1);
          } else if (payload.plan?.charge_frequency === 'ANNUALLY') {
            expirationDate.setFullYear(expirationDate.getFullYear() + 1);
          } else {
            expirationDate.setMonth(expirationDate.getMonth() + 1);
          }
          
          await storage.updateUser(renewUser.id, {
            planId: planType,
            planStartDate: new Date(),
            planExpiresAt: expirationDate,
            requestsUsed: 0,
            cycleStartDate: new Date()
          });
          console.log(`[WEBHOOK] Plan renewed for existing user: ${renewUser.email}`);
        }
        break;
        
      default:
        console.log(`[WEBHOOK] Unhandled event: ${payload.event}`);
    }
    
    res.status(200).json({ success: true, message: 'Webhook processed successfully' });
    
  } catch (error) {
    console.error('[WEBHOOK] Error processing Kirvano webhook:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error processing webhook',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default webhookRouter;