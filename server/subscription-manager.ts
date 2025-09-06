import { storage } from './storage';
import { activityLogger } from './activity-logger';

interface PlanLimits {
  [key: string]: {
    monthlyRequests: number;
    features: string[];
  };
}

const PLAN_LIMITS: PlanLimits = {
  'plan-monthly': { monthlyRequests: 3000, features: ['chart_analysis', 'ai_insights'] },
  'plan-semester': { monthlyRequests: 18000, features: ['chart_analysis', 'ai_insights', 'advanced_patterns'] },
  'plan-annual': { monthlyRequests: 36000, features: ['chart_analysis', 'ai_insights', 'advanced_patterns', 'priority_support'] }
};

class SubscriptionManager {
  private checkInterval: NodeJS.Timeout | null = null;

  constructor() {
    console.log('[SUBSCRIPTION-MANAGER] Initializing subscription manager...');
  }

  // Inicia verificação periódica de planos expirados (a cada 1 hora)
  startPeriodicCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    // Executa imediatamente e depois a cada hora
    this.checkExpiredPlans();
    
    this.checkInterval = setInterval(() => {
      this.checkExpiredPlans();
    }, 4 * 60 * 60 * 1000); // 4 horas para produção

    console.log('[SUBSCRIPTION-MANAGER] Periodic plan checks started (every 4 hours)');
  }

  // Para verificação periódica
  stopPeriodicCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log('[SUBSCRIPTION-MANAGER] Periodic plan checks stopped');
    }
  }

  // Verifica e desativa planos expirados
  async checkExpiredPlans() {
    try {
      console.log('[SUBSCRIPTION-MANAGER] Checking for expired plans...');
      
      const now = new Date();
      const expiredUsers = await storage.getUsersWithExpiredPlans(now);
      
      console.log(`[SUBSCRIPTION-MANAGER] Found ${expiredUsers.length} expired plans`);
      
      for (const user of expiredUsers) {
        await this.deactivateExpiredPlan(user);
      }
      
      if (expiredUsers.length > 0) {
        console.log(`[SUBSCRIPTION-MANAGER] Successfully deactivated ${expiredUsers.length} expired plans`);
      }
      
    } catch (error) {
      console.error('[SUBSCRIPTION-MANAGER] Error checking expired plans:', error);
    }
  }

  // Desativa um plano expirado específico
  async deactivateExpiredPlan(user: any) {
    try {
      console.log(`[SUBSCRIPTION-MANAGER] Deactivating expired plan for user: ${user.email} (Plan: ${user.planId})`);
      
      // Atualiza usuário para plano gratuito
      await storage.updateUser(user.id, {
        planId: null,
        planStartDate: null,
        planExpiresAt: null,
        requestsUsed: 0,
        cycleStartDate: null
      });
      
      // Log da desativação
      activityLogger.logActivity(
        'PLAN_EXPIRED',
        user.id,
        `Plano ${user.planId} expirado e desativado automaticamente`,
        'system',
        'SubscriptionManager',
        { 
          expiredPlan: user.planId,
          expirationDate: user.planExpiresAt,
          autoDeactivated: true
        }
      );
      
      console.log(`[SUBSCRIPTION-MANAGER] Plan deactivated for user: ${user.email}`);
      
    } catch (error) {
      console.error(`[SUBSCRIPTION-MANAGER] Error deactivating plan for user ${user.email}:`, error);
    }
  }

  // Calcula dias restantes de um plano
  getDaysRemaining(expirationDate: Date): number {
    const now = new Date();
    
    // Reset time to compare only dates for consistency with client-side calculations
    const expiryDate = new Date(expirationDate.getFullYear(), expirationDate.getMonth(), expirationDate.getDate());
    const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const diffTime = expiryDate.getTime() - currentDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  // Verifica se um plano está próximo do vencimento (últimos 7 dias)
  isPlanNearExpiry(expirationDate: Date): boolean {
    const daysRemaining = this.getDaysRemaining(expirationDate);
    return daysRemaining <= 7 && daysRemaining > 0;
  }

  // Verifica se um plano está expirado
  isPlanExpired(expirationDate: Date): boolean {
    return this.getDaysRemaining(expirationDate) <= 0;
  }

  // Renova um plano (usado pelo webhook)
  async renewPlan(userId: string, planType: string, chargeFrequency: string) {
    try {
      console.log(`[SUBSCRIPTION-MANAGER] Renewing plan for user: ${userId} - Plan: ${planType}`);
      
      // Calcula nova data de expiração
      let expirationDate = new Date();
      if (chargeFrequency === 'MONTHLY') {
        expirationDate.setMonth(expirationDate.getMonth() + 1);
      } else if (chargeFrequency === 'ANNUALLY') {
        expirationDate.setFullYear(expirationDate.getFullYear() + 1);
      } else if (chargeFrequency === 'SEMIANNUALLY') {
        expirationDate.setMonth(expirationDate.getMonth() + 6);
      } else {
        expirationDate.setMonth(expirationDate.getMonth() + 1); // Default: 1 mês
      }
      
      // Atualiza usuário com renovação
      await storage.updateUser(userId, {
        planId: planType,
        planStartDate: new Date(),
        planExpiresAt: expirationDate,
        requestsUsed: 0, // Reset requests na renovação
        cycleStartDate: new Date()
      });
      
      console.log(`[SUBSCRIPTION-MANAGER] Plan renewed successfully - User: ${userId}, Expires: ${expirationDate.toISOString()}`);
      return true;
      
    } catch (error) {
      console.error(`[SUBSCRIPTION-MANAGER] Error renewing plan for user ${userId}:`, error);
      return false;
    }
  }

  // Cancela um plano (usado pelo webhook)
  async cancelPlan(userId: string) {
    try {
      console.log(`[SUBSCRIPTION-MANAGER] Canceling plan for user: ${userId}`);
      
      // Remove o plano do usuário (volta para free)
      await storage.updateUser(userId, {
        planId: null,
        planStartDate: null,
        planExpiresAt: null,
        requestsUsed: 0,
        cycleStartDate: null
      });
      
      console.log(`[SUBSCRIPTION-MANAGER] Plan canceled successfully - User: ${userId}`);
      return true;
      
    } catch (error) {
      console.error(`[SUBSCRIPTION-MANAGER] Error canceling plan for user ${userId}:`, error);
      return false;
    }
  }

  // Obtém informações do plano
  getPlanInfo(planId: string | null) {
    if (!planId || !PLAN_LIMITS[planId]) {
      return {
        name: 'Gratuito',
        monthlyRequests: 10,
        features: ['basic_analysis']
      };
    }
    
    return {
      name: planId.replace('plan-', '').charAt(0).toUpperCase() + planId.replace('plan-', '').slice(1),
      ...PLAN_LIMITS[planId]
    };
  }
}

// Singleton instance
export const subscriptionManager = new SubscriptionManager();

// Auto-start periodic checks when imported
subscriptionManager.startPeriodicCheck();