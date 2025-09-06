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
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // If user has no plan, they're on free tier with very limited access
      if (!user.planId) {
        return res.status(403).json({ 
          error: "Upgrade required", 
          message: "Esta funcionalidade requer um plano pago. Faça upgrade para continuar.",
          upgradeRequired: true
        });
      }

      const plan = await storage.getPlan(user.planId);
      if (!plan) {
        return res.status(403).json({ error: "Invalid plan" });
      }

      // Check if plan has the required feature
      if (!(plan as any)[feature]) {
        return res.status(403).json({ 
          error: "Feature not available", 
          message: "Esta funcionalidade não está disponível no seu plano atual. Faça upgrade para acessar.",
          upgradeRequired: true,
          requiredFeature: feature
        });
      }

      next();
    } catch (error) {
      console.error("Error checking plan limits:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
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
      if (analysisCount >= 5) {
        return res.status(403).json({
          error: "Analysis limit reached",
          message: "Você atingiu o limite de 5 análises por mês do plano gratuito. Faça upgrade para análises ilimitadas.",
          upgradeRequired: true,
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
  const cycleStart = user.cycleStartDate ? new Date(user.cycleStartDate) : new Date();
  return cycleStart;
}