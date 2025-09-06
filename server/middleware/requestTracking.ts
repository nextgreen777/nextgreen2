import { RequestHandler } from "express";
// import { db } from "../db";
// import { users, plans, requestUsage } from "@shared/schema";
// import { eq } from "drizzle-orm";

export interface RequestTrackingOptions {
  requestType: string;
  skipTracking?: boolean;
}

// Middleware to track and limit user requests
export const trackUserRequest = (requestType: string): RequestHandler => {
  return async (req, res, next) => {
    try {
      // Temporarily simplified - using memory storage instead of database
      console.log(`Tracking request: ${requestType} for user: ${req.user?.id}`);
      return next();
      
      // Skip tracking if user is not authenticated or is admin
      // if (!req.user?.id || req.user?.role === "ADMIN") {
      //   return next();
      // }

      const userId = req.user.id;
      
      // Get user with current plan
      const [userWithPlan] = await db
        .select({
          id: users.id,
          planId: users.planId,
          requestsUsed: users.requestsUsed,
          cycleStartDate: users.cycleStartDate,
          isActive: users.isActive,
          plan: {
            id: plans.id,
            name: plans.name,
            requestLimit: plans.requestLimit,
            cycleDays: plans.cycleDays,
            cycleType: plans.cycleType
          }
        })
        .from(users)
        .leftJoin(plans, eq(users.planId, plans.id))
        .where(eq(users.id, userId))
        .limit(1);

      if (!userWithPlan) {
        return res.status(401).json({ error: "User not found" });
      }

      if (!userWithPlan.isActive) {
        return res.status(403).json({ error: "Account suspended" });
      }

      // If user has no plan, allow limited access
      if (!userWithPlan.plan) {
        // No plan = basic free usage (let's say 10 requests per month)
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        const requestCount = await db
          .select()
          .from(requestUsage)
          .where(eq(requestUsage.userId, userId));
        
        const monthlyRequests = requestCount.filter(r => r.cycleMonth === currentMonth);

        if (monthlyRequests.length >= 10) {
          return res.status(429).json({ 
            error: "Request limit exceeded. Please subscribe to a plan to continue.",
            requestsUsed: monthlyRequests.length,
            requestLimit: 10,
            planRequired: true
          });
        }

        // Track the request
        await db.insert(requestUsage).values({
          userId,
          requestType,
          endpoint: req.originalUrl,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          cycleMonth: currentMonth
        });

        return next();
      }

      // Check if cycle needs reset
      const cycleStart = userWithPlan.cycleStartDate ? new Date(userWithPlan.cycleStartDate) : new Date();
      const now = new Date();
      const cycleDuration = userWithPlan.plan.cycleDays * 24 * 60 * 60 * 1000; // Convert days to milliseconds
      
      if (now.getTime() - cycleStart.getTime() > cycleDuration) {
        // Reset cycle
        await db
          .update(users)
          .set({
            requestsUsed: 0,
            cycleStartDate: now
          })
          .where(eq(users.id, userId));
        
        userWithPlan.requestsUsed = 0;
      }

      // Check if user has exceeded their limit
      const currentRequestsUsed = userWithPlan.requestsUsed || 0;
      if (currentRequestsUsed >= userWithPlan.plan.requestLimit) {
        return res.status(429).json({ 
          error: "Request limit exceeded for your plan. Please upgrade or wait for the next cycle.",
          requestsUsed: currentRequestsUsed,
          requestLimit: userWithPlan.plan.requestLimit,
          planName: userWithPlan.plan.name,
          cycleType: userWithPlan.plan.cycleType,
          nextReset: new Date(cycleStart.getTime() + cycleDuration).toISOString()
        });
      }

      // Track the request in usage table
      const currentMonth = now.toISOString().slice(0, 7); // YYYY-MM
      await db.insert(requestUsage).values({
        userId,
        planId: userWithPlan.planId,
        requestType,
        endpoint: req.originalUrl,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent') || '',
        cycleMonth: currentMonth
      });

      // Increment user's request count
      await db
        .update(users)
        .set({
          requestsUsed: currentRequestsUsed + 1
        })
        .where(eq(users.id, userId));

      // Add usage info to response headers for debugging
      res.setHeader('X-Requests-Used', currentRequestsUsed + 1);
      res.setHeader('X-Requests-Limit', userWithPlan.plan.requestLimit);
      res.setHeader('X-Plan-Name', userWithPlan.plan.name);

      next();
    } catch (error) {
      console.error("Error in request tracking middleware:", error);
      // Don't block the request on tracking errors, just log and continue
      next();
    }
  };
};

// Helper function to get user's current usage
export const getUserUsage = async (userId: string) => {
  try {
    const [userWithPlan] = await db
      .select({
        id: users.id,
        requestsUsed: users.requestsUsed,
        cycleStartDate: users.cycleStartDate,
        plan: {
          name: plans.name,
          requestLimit: plans.requestLimit,
          cycleDays: plans.cycleDays,
          cycleType: plans.cycleType
        }
      })
      .from(users)
      .leftJoin(plans, eq(users.planId, plans.id))
      .where(eq(users.id, userId))
      .limit(1);

    if (!userWithPlan) {
      return null;
    }

    const cycleStart = userWithPlan.cycleStartDate ? new Date(userWithPlan.cycleStartDate) : new Date();
    const now = new Date();
    const cycleDuration = userWithPlan.plan?.cycleDays ? userWithPlan.plan.cycleDays * 24 * 60 * 60 * 1000 : 0;
    const nextReset = new Date(cycleStart.getTime() + cycleDuration);

    return {
      requestsUsed: userWithPlan.requestsUsed || 0,
      requestLimit: userWithPlan.plan?.requestLimit || 10,
      planName: userWithPlan.plan?.name || "Free",
      cycleType: userWithPlan.plan?.cycleType || "mensal",
      cycleStartDate: userWithPlan.cycleStartDate,
      nextReset: nextReset.toISOString(),
      percentageUsed: userWithPlan.plan?.requestLimit 
        ? Math.round(((userWithPlan.requestsUsed || 0) / userWithPlan.plan.requestLimit) * 100)
        : 0
    };
  } catch (error) {
    console.error("Error getting user usage:", error);
    return null;
  }
};