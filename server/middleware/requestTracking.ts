import { RequestHandler } from "express";
import { storage } from "../storage";

export interface RequestTrackingOptions {
  requestType: string;
  skipTracking?: boolean;
}

// Simplified middleware for in-memory storage
export const trackUserRequest = (requestType: string): RequestHandler => {
  return async (req, res, next) => {
    try {
      // Skip tracking if user is not authenticated or is admin
      if (!req.user?.id || req.user?.role === "ADMIN") {
        return next();
      }

      const userId = req.user.id;
      
      // Get user with current plan
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      if (!user.isActive) {
        return res.status(403).json({ error: "Account suspended" });
      }

      // Get user's plan
      const plan = await storage.getPlan(user.planId);
      
      if (!plan) {
        // No plan = basic free usage (limited access)
        // For in-memory storage, we'll allow limited access without complex tracking
        return next();
      }

      // Simplified request tracking - just check if user has access
      // In production, you'd want proper request counting and limits
      console.log(`Request: ${requestType} by user ${userId} with plan ${plan.name}`);
      
      // Add usage info to response headers for debugging
      res.setHeader('X-Plan-Name', plan.name);
      res.setHeader('X-Request-Type', requestType);

      next();
    } catch (error) {
      console.error("Error in request tracking middleware:", error);
      // Don't block the request on tracking errors, just log and continue
      next();
    }
  };
};

// Helper function to get user's current usage (simplified)
export const getUserUsage = async (userId: string) => {
  try {
    const user = await storage.getUser(userId);
    if (!user) {
      return null;
    }

    const plan = await storage.getPlan(user.planId);
    
    console.log(`[DEBUG] getUserUsage for user ${userId}: planId=${user.planId}, plan found=${!!plan}`);
    
    // Calculate days remaining
    let daysRemaining = 0;
    let planStatus = 'no-plan';
    
    if (user.planExpiresAt) {
      const now = new Date();
      const expirationDate = new Date(user.planExpiresAt);
      
      // Reset time to compare only dates for consistency
      const expiryDate = new Date(expirationDate.getFullYear(), expirationDate.getMonth(), expirationDate.getDate());
      const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      const timeDiff = expiryDate.getTime() - currentDate.getTime();
      daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (daysRemaining < 0) {
        planStatus = 'expired';
      } else if (daysRemaining <= 7) {
        planStatus = 'warning';
      } else {
        planStatus = 'active';
      }
    } else if (plan?.id === 'plan-free') {
      // Free plan doesn't expire but should have status 'free'
      planStatus = 'free';
      daysRemaining = 999; // Infinite for free plan
    }

    return {
      requestsUsed: user.requestsUsed || 0,
      requestLimit: plan?.requestLimit || 2,
      planName: plan?.name || "Gratuito",
      cycleType: plan?.cycleType || "mensal",
      cycleStartDate: user.cycleStartDate,
      planExpiresAt: user.planExpiresAt,
      daysRemaining: Math.max(0, daysRemaining), // Don't show negative days
      planStatus: planStatus,
      percentageUsed: plan?.requestLimit 
        ? Math.round(((user.requestsUsed || 0) / plan.requestLimit) * 100)
        : 0
    };
  } catch (error) {
    console.error("Error getting user usage:", error);
    return null;
  }
};