import { Router } from 'express';
import { storage } from '../storage';
import bcryptjs from 'bcryptjs';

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

// Função para criar ou encontrar usuário
async function findOrCreateUser(customerData: KirvanoWebhookPayload['customer']): Promise<any> {
  // Primeiro tenta encontrar por email
  let user = await storage.getUserByEmail(customerData.email);
  
  if (user) {
    console.log(`[WEBHOOK] User found: ${user.email}`);
    return user;
  }
  
  // Se não encontrou, cria novo usuário
  console.log(`[WEBHOOK] Creating new user: ${customerData.email}`);
  
  // Gera senha temporária
  const tempPassword = Math.random().toString(36).slice(-8);
  const passwordHash = bcryptjs.hashSync(tempPassword, 10);
  
  const newUser = await storage.createUser({
    email: customerData.email,
    name: customerData.name,
    phone: customerData.phone_number,
    passwordHash: passwordHash,
    role: 'USER',
    language: 'pt',
    timezone: 'UTC-3',
    currency: 'BRL'
  });
  
  console.log(`[WEBHOOK] New user created: ${newUser.email} (temp password: ${tempPassword})`);
  return newUser;
}

// Webhook do Kirvano
webhookRouter.post('/kirvano', async (req, res) => {
  try {
    const payload: KirvanoWebhookPayload = req.body;
    console.log(`[KIRVANO WEBHOOK] Received ${payload.event}:`, JSON.stringify(payload, null, 2));
    
    // Encontra ou cria o usuário
    const user = await findOrCreateUser(payload.customer);
    
    switch (payload.event) {
      case 'SALE_APPROVED':
        await handleSaleApproved(user, payload);
        break;
        
      case 'SUBSCRIPTION_CANCELED':
        await handleSubscriptionCanceled(user, payload);
        break;
        
      case 'SUBSCRIPTION_EXPIRED':
        await handleSubscriptionExpired(user, payload);
        break;
        
      case 'SUBSCRIPTION_RENEWED':
        await handleSubscriptionRenewed(user, payload);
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

// Handler para compra aprovada
async function handleSaleApproved(user: any, payload: KirvanoWebhookPayload) {
  console.log(`[WEBHOOK] Processing sale approved for user ${user.email}`);
  
  // Determina o plano baseado nos produtos
  const planId = mapProductToPlan(payload.products, payload.plan?.name);
  console.log(`[WEBHOOK] Mapped to plan: ${planId}`);
  
  // Calcula data de expiração
  let expirationDate = new Date();
  if (payload.plan?.charge_frequency === 'MONTHLY') {
    expirationDate.setMonth(expirationDate.getMonth() + 1);
  } else if (payload.plan?.charge_frequency === 'ANNUALLY') {
    expirationDate.setFullYear(expirationDate.getFullYear() + 1);
  } else {
    // Default: 1 mês
    expirationDate.setMonth(expirationDate.getMonth() + 1);
  }
  
  // Atualiza usuário com o novo plano
  await storage.updateUser(user.id, {
    planId: planId,
    planStartDate: new Date(),
    planExpiresAt: expirationDate,
    requestsUsed: 0,
    cycleStartDate: new Date()
  });
  
  console.log(`[WEBHOOK] User ${user.email} updated with plan ${planId}, expires at ${expirationDate.toISOString()}`);
}

// Handler para assinatura cancelada
async function handleSubscriptionCanceled(user: any, payload: KirvanoWebhookPayload) {
  console.log(`[WEBHOOK] Processing subscription canceled for user ${user.email}`);
  
  // Remove o plano do usuário (volta para free)
  await storage.updateUser(user.id, {
    planId: null,
    planStartDate: null,
    planExpiresAt: null,
    requestsUsed: 0,
    cycleStartDate: null
  });
  
  console.log(`[WEBHOOK] User ${user.email} downgraded to free plan`);
}

// Handler para assinatura expirada
async function handleSubscriptionExpired(user: any, payload: KirvanoWebhookPayload) {
  console.log(`[WEBHOOK] Processing subscription expired for user ${user.email}`);
  
  // Por enquanto, apenas remove o plano. Pode implementar grace period depois
  await storage.updateUser(user.id, {
    planId: null,
    planStartDate: null,
    planExpiresAt: null,
    requestsUsed: 0,
    cycleStartDate: null
  });
  
  console.log(`[WEBHOOK] User ${user.email} downgraded due to expiration`);
}

// Handler para assinatura renovada
async function handleSubscriptionRenewed(user: any, payload: KirvanoWebhookPayload) {
  console.log(`[WEBHOOK] Processing subscription renewed for user ${user.email}`);
  
  // Determina o plano baseado nos produtos
  const planId = mapProductToPlan(payload.products, payload.plan?.name);
  console.log(`[WEBHOOK] Renewed plan: ${planId}`);
  
  // Calcula nova data de expiração
  let newExpirationDate = new Date();
  if (payload.plan?.charge_frequency === 'MONTHLY') {
    newExpirationDate.setMonth(newExpirationDate.getMonth() + 1);
  } else if (payload.plan?.charge_frequency === 'ANNUALLY') {
    newExpirationDate.setFullYear(newExpirationDate.getFullYear() + 1);
  } else {
    newExpirationDate.setMonth(newExpirationDate.getMonth() + 1);
  }
  
  // Atualiza usuário com renovação
  await storage.updateUser(user.id, {
    planId: planId,
    planStartDate: new Date(),
    planExpiresAt: newExpirationDate,
    requestsUsed: 0, // Reset requests na renovação
    cycleStartDate: new Date()
  });
  
  console.log(`[WEBHOOK] User ${user.email} renewed with plan ${planId}, expires at ${newExpirationDate.toISOString()}`);
}

export default webhookRouter;