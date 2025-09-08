import { Request, Response, NextFunction } from "express";
import { storage } from "../storage";

// Define plan feature type
type PlanFeature = 'hasJournalAccess' | 'hasSignalsAccess' | 'hasEducationalAccess' | 
  'hasAIAccess' | 'hasChatAccess' | 'hasAdvancedReports' | 
  'hasPrioritySupport' | 'hasVipSupport' | 'hasBetaAccess';

// Middleware to check if user has access to specific features based on their plan
export const requirePlanFeature = (feature: PlanFeature) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      console.log(`[PLAN-FEATURE-CHECK] Checking feature '${feature}' for user: ${userId}`);
      
      if (!userId) {
        console.log(`[PLAN-FEATURE-CHECK] No user ID found - authentication required`);
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        console.log(`[PLAN-FEATURE-CHECK] User ${userId} not found in database`);
        return res.status(404).json({ error: "User not found" });
      }

      console.log(`[PLAN-FEATURE-CHECK] User ${userId} has planId: ${user.planId}`);

      // If user has no plan, they're on free tier with very limited access
      if (!user.planId) {
        console.log(`[PLAN-FEATURE-CHECK] User ${userId} has no plan - denying access to ${feature}`);
        return res.status(403).json({ 
          error: "Upgrade required", 
          message: "Esta funcionalidade requer um plano pago. Faça upgrade para continuar.",
          upgradeRequired: true
        });
      }

      const plan = await storage.getPlan(user.planId);
      if (!plan) {
        console.log(`[PLAN-FEATURE-CHECK] Plan ${user.planId} not found for user ${userId}`);
        return res.status(403).json({ error: "Invalid plan" });
      }

      console.log(`[PLAN-FEATURE-CHECK] Plan ${user.planId} found for user ${userId}:`, {
        planName: plan.name,
        hasJournalAccess: plan.hasJournalAccess,
        featureValue: (plan as any)[feature]
      });

      // Check if plan has the required feature
      if (!(plan as any)[feature]) {
        console.log(`[PLAN-FEATURE-CHECK] Plan ${user.planId} does not have feature '${feature}' - denying access`);
        return res.status(403).json({ 
          error: "Feature not available", 
          message: "Esta funcionalidade não está disponível no seu plano atual. Faça upgrade para acessar.",
          upgradeRequired: true,
          requiredFeature: feature
        });
      }

      console.log(`[PLAN-FEATURE-CHECK] Access granted - User ${userId} has feature '${feature}' in plan ${user.planId}`);
      next();
    } catch (error) {
      console.error("[PLAN-FEATURE-CHECK] Error checking plan limits:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
};

// Middleware to check request limits using MemStorage
export const checkRequestLimit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // If user has no plan, they're on free tier with very limited requests
    if (!user.planId) {
      // Free tier: only 2 requests total
      if ((user.requestsUsed || 0) >= 2) {
        return res.status(403).json({
          error: "Request limit reached",
          message: "Você atingiu o limite de 2 requisições do plano gratuito. Faça upgrade para continuar.",
          upgradeRequired: true,
          limit: 2,
          used: user.requestsUsed || 0
        });
      }
      return next();
    }

    const plan = await storage.getPlan(user.planId);
    if (!plan) {
      return res.status(403).json({ error: "Invalid plan" });
    }

    // Check if user needs cycle reset
    const cycleStart = user.cycleStartDate ? new Date(user.cycleStartDate) : new Date();
    const now = new Date();
    const cycleDuration = plan.cycleDays * 24 * 60 * 60 * 1000;
    
    if (now.getTime() - cycleStart.getTime() > cycleDuration) {
      // Reset cycle
      await storage.updateUser(userId, {
        requestsUsed: 0,
        cycleStartDate: now
      });
      user.requestsUsed = 0;
    }

    // Check request limit
    console.log(`[REQUEST_LIMIT] User ${userId} - Plan: ${plan.name}, Used: ${user.requestsUsed || 0}, Limit: ${plan.requestLimit}`);
    
    if ((user.requestsUsed || 0) >= plan.requestLimit) {
      return res.status(403).json({
        error: "Request limit reached",
        message: `Você atingiu o limite de ${plan.requestLimit} requisições do seu plano ${plan.name}. Faça upgrade ou aguarde o próximo ciclo.`,
        upgradeRequired: true,
        limit: plan.requestLimit,
        used: user.requestsUsed || 0
      });
    }

    next();
  } catch (error) {
    console.error("Error checking request limit:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Middleware to increment request count after successful request
export const incrementRequestCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next();
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return next();
    }

    // Increment request count
    await storage.updateUser(userId, {
      requestsUsed: (user.requestsUsed || 0) + 1
    });

    next();
  } catch (error) {
    console.error("Error incrementing request count:", error);
    next(); // Don't block on counting errors
  }
};

// Middleware to check analysis limits
export const checkAnalysisLimit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // If user has no plan, they're on free tier with 5 analysis limit
    if (!user.planId) {
      const analysisCount = await storage.getAnalysisCount(userId, getCurrentCycleStart(user));
      console.log(`User ${userId} analysis count: ${analysisCount}, limit: 5`);
      if (analysisCount >= 5) {
        console.log(`Analysis limit exceeded for user ${userId}: ${analysisCount}/5`);
        return res.status(429).json({
          error: "Analysis limit reached",
          message: "Você atingiu o limite de 5 análises por mês do plano gratuito. Faça upgrade para análises ilimitadas.",
          upgradeRequired: true,
          errorType: "UPGRADE_REQUIRED",
          limit: 5,
          used: analysisCount
        });
      }
      return next();
    }

    const plan = await storage.getPlan(user.planId);
    if (!plan) {
      return res.status(403).json({ error: "Invalid plan" });
    }

    // Check analysis limit if plan has one
    if (plan.analysisLimit !== null) {
      const analysisCount = await storage.getAnalysisCount(userId, getCurrentCycleStart(user));
      if (analysisCount >= plan.analysisLimit) {
        return res.status(403).json({
          error: "Analysis limit reached",
          message: `Você atingiu o limite de ${plan.analysisLimit} análises do seu plano ${plan.name}.`,
          upgradeRequired: true,
          limit: plan.analysisLimit,
          used: analysisCount
        });
      }
    }

    next();
  } catch (error) {
    console.error("Error checking analysis limit:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Helper function to get current cycle start date
function getCurrentCycleStart(user: any): Date {
  const now = new Date();
  
  // For free users, use beginning of current month as cycle start
  if (!user.planId) {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    console.log(`Free user cycle start: ${monthStart.toISOString()}`);
    return monthStart;
  }
  
  // For paid users, use their cycle start date or current date
  const cycleStart = user.cycleStartDate ? new Date(user.cycleStartDate) : new Date();
  console.log(`Paid user cycle start: ${cycleStart.toISOString()}`);
  return cycleStart;
}