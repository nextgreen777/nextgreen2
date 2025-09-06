import { Router } from "express";
import { db } from "../db";
import { users, plans, planMigrations, requestUsage } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middleware";
import type { InsertPlan } from "@shared/schema";

export const adminRouter = Router();

// Apply auth and admin middleware to all routes
adminRouter.use(requireAuth, requireAdmin);

// Get all users
adminRouter.get("/users", async (req, res) => {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        phone: users.phone,
        role: users.role,
        planId: users.planId,
        isActive: users.isActive,
        createdAt: users.createdAt,
        language: users.language,
        timezone: users.timezone,
        currency: users.currency
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    res.json({ users: allUsers });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Get user by ID
adminRouter.get("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// Update user plan with migration tracking
adminRouter.patch("/users/:userId/plan", async (req, res) => {
  try {
    const { userId } = req.params;
    const { planId, reason, resetRequestsUsed = true } = req.body;
    const adminId = req.user?.id;

    // Get current user data
    const [currentUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify new plan exists
    if (planId) {
      const [plan] = await db
        .select()
        .from(plans)
        .where(eq(plans.id, planId))
        .limit(1);

      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }
    }

    // Record migration in history
    if (currentUser.planId !== planId) {
      await db.insert(planMigrations).values({
        userId,
        fromPlanId: currentUser.planId,
        toPlanId: planId,
        adminId,
        reason,
        previousRequestsUsed: currentUser.requestsUsed || 0,
        resetRequestsUsed
      });
    }

    // Update user with new plan
    const updateData: any = { planId };
    
    if (resetRequestsUsed) {
      updateData.requestsUsed = 0;
      updateData.cycleStartDate = new Date();
    }
    
    if (planId !== currentUser.planId) {
      updateData.planStartDate = new Date();
    }

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();

    res.json({ 
      message: "User plan updated successfully",
      user: updatedUser,
      migrationRecorded: currentUser.planId !== planId
    });
  } catch (error) {
    console.error("Error updating user plan:", error);
    res.status(500).json({ error: "Failed to update user plan" });
  }
});

// Update user details
adminRouter.patch("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, phone, planId } = req.body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (planId !== undefined) updateData.planId = planId;

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ 
      message: "User updated successfully",
      user: updatedUser 
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Email already exists" });
    }
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// Toggle user active status
adminRouter.patch("/users/:userId/status", async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ error: "isActive must be a boolean" });
    }

    const [updatedUser] = await db
      .update(users)
      .set({ isActive })
      .where(eq(users.id, userId))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ 
      message: `User ${isActive ? "activated" : "suspended"} successfully`,
      user: updatedUser 
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    res.status(500).json({ error: "Failed to update user status" });
  }
});

// Get all plans
adminRouter.get("/plans", async (req, res) => {
  try {
    const allPlans = await db
      .select()
      .from(plans)
      .orderBy(plans.price);

    res.json({ plans: allPlans });
  } catch (error) {
    console.error("Error fetching plans:", error);
    res.status(500).json({ error: "Failed to fetch plans" });
  }
});

// Create plan
adminRouter.post("/plans", async (req, res) => {
  try {
    const { name, price, features, requestLimit, cycleType, cycleDays, analysisLimit } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: "Name and price are required" });
    }

    const planData: InsertPlan = {
      name,
      price: price.toString(),
      features: features || [],
      requestLimit: requestLimit || 3000,
      cycleType: cycleType || "mensal",
      cycleDays: cycleDays || 30,
      analysisLimit,
      isActive: true
    };

    const [newPlan] = await db.insert(plans).values(planData).returning();

    res.status(201).json({ 
      message: "Plan created successfully",
      plan: newPlan 
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Plan name already exists" });
    }
    console.error("Error creating plan:", error);
    res.status(500).json({ error: "Failed to create plan" });
  }
});

// Initialize default plans
adminRouter.post("/plans/initialize-defaults", async (req, res) => {
  try {
    const defaultPlans = [
      {
        name: "Mensal",
        price: "97.80",
        features: ["3.000 requisições por mês", "Análise de gráficos com IA", "Chat com GPT integrado", "Suporte básico"],
        requestLimit: 3000,
        cycleType: "mensal",
        cycleDays: 30,
        analysisLimit: null,
        isActive: true
      },
      {
        name: "Semestral",
        price: "497.00", 
        features: ["15.000 requisições por semestre", "Análise de gráficos com IA", "Chat com GPT integrado", "Suporte prioritário", "Relatórios avançados"],
        requestLimit: 15000,
        cycleType: "semestral",
        cycleDays: 180,
        analysisLimit: null,
        isActive: true
      },
      {
        name: "Anual",
        price: "897.00",
        features: ["40.000 requisições por ano", "Análise de gráficos com IA", "Chat com GPT integrado", "Suporte VIP", "Relatórios avançados", "Acesso a funcionalidades beta"],
        requestLimit: 40000,
        cycleType: "anual", 
        cycleDays: 365,
        analysisLimit: null,
        isActive: true
      }
    ];

    // Check if plans already exist
    const existingPlans = await db.select().from(plans);
    if (existingPlans.length > 0) {
      return res.status(400).json({ 
        error: "Plans already exist. Use update endpoints to modify existing plans." 
      });
    }

    const createdPlans = await db
      .insert(plans)
      .values(defaultPlans)
      .returning();

    res.status(201).json({ 
      message: "Default plans created successfully",
      plans: createdPlans 
    });
  } catch (error) {
    console.error("Error creating default plans:", error);
    res.status(500).json({ error: "Failed to create default plans" });
  }
});

// Update plan
adminRouter.patch("/plans/:planId", async (req, res) => {
  try {
    const { planId } = req.params;
    const { name, price, features } = req.body;

    const updateData: Partial<InsertPlan> = {};
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = price.toString();
    if (features !== undefined) updateData.features = features;

    const [updatedPlan] = await db
      .update(plans)
      .set(updateData)
      .where(eq(plans.id, planId))
      .returning();

    if (!updatedPlan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    res.json({ 
      message: "Plan updated successfully",
      plan: updatedPlan 
    });
  } catch (error) {
    console.error("Error updating plan:", error);
    res.status(500).json({ error: "Failed to update plan" });
  }
});

// Delete plan
adminRouter.delete("/plans/:planId", async (req, res) => {
  try {
    const { planId } = req.params;

    // Check if any users are using this plan
    const [userWithPlan] = await db
      .select()
      .from(users)
      .where(eq(users.planId, planId))
      .limit(1);

    if (userWithPlan) {
      return res.status(400).json({ 
        error: "Cannot delete plan - users are currently using this plan" 
      });
    }

    const [deletedPlan] = await db
      .delete(plans)
      .where(eq(plans.id, planId))
      .returning();

    if (!deletedPlan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    res.json({ message: "Plan deleted successfully" });
  } catch (error) {
    console.error("Error deleting plan:", error);
    res.status(500).json({ error: "Failed to delete plan" });
  }
});

// Dashboard stats
adminRouter.get("/stats", async (req, res) => {
  try {
    const totalUsers = await db.select().from(users);
    const activeUsers = totalUsers.filter(u => u.isActive);
    const adminUsers = totalUsers.filter(u => u.role === "ADMIN");
    const totalPlans = await db.select().from(plans);

    const stats = {
      totalUsers: totalUsers.length,
      activeUsers: activeUsers.length,
      suspendedUsers: totalUsers.length - activeUsers.length,
      adminUsers: adminUsers.length,
      totalPlans: totalPlans.length,
      usersByPlan: totalPlans.map(plan => ({
        planName: plan.name,
        userCount: totalUsers.filter(u => u.planId === plan.id).length
      }))
    };

    res.json({ stats });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Get detailed user information including plan usage
adminRouter.get("/users/:userId/detailed", async (req, res) => {
  try {
    const { userId } = req.params;
    
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        phone: users.phone,
        role: users.role,
        planId: users.planId,
        isActive: users.isActive,
        requestsUsed: users.requestsUsed,
        cycleStartDate: users.cycleStartDate,
        planStartDate: users.planStartDate,
        createdAt: users.createdAt,
        language: users.language,
        timezone: users.timezone,
        currency: users.currency
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get current plan details
    let currentPlan = null;
    if (user.planId) {
      const [plan] = await db
        .select()
        .from(plans)
        .where(eq(plans.id, user.planId))
        .limit(1);
      currentPlan = plan;
    }

    // Get migration history
    const migrationHistory = await db
      .select({
        id: planMigrations.id,
        fromPlanId: planMigrations.fromPlanId,
        toPlanId: planMigrations.toPlanId,
        reason: planMigrations.reason,
        previousRequestsUsed: planMigrations.previousRequestsUsed,
        resetRequestsUsed: planMigrations.resetRequestsUsed,
        createdAt: planMigrations.createdAt
      })
      .from(planMigrations)
      .where(eq(planMigrations.userId, userId))
      .orderBy(desc(planMigrations.createdAt))
      .limit(10);

    res.json({ 
      user,
      currentPlan,
      migrationHistory
    });
  } catch (error) {
    console.error("Error fetching detailed user:", error);
    res.status(500).json({ error: "Failed to fetch detailed user information" });
  }
});

// Get plan migration history for all users
adminRouter.get("/migrations", async (req, res) => {
  try {
    const migrations = await db
      .select({
        id: planMigrations.id,
        userId: planMigrations.userId,
        fromPlanId: planMigrations.fromPlanId,
        toPlanId: planMigrations.toPlanId,
        adminId: planMigrations.adminId,
        reason: planMigrations.reason,
        previousRequestsUsed: planMigrations.previousRequestsUsed,
        resetRequestsUsed: planMigrations.resetRequestsUsed,
        createdAt: planMigrations.createdAt,
        userName: users.name,
        userEmail: users.email
      })
      .from(planMigrations)
      .leftJoin(users, eq(planMigrations.userId, users.id))
      .orderBy(desc(planMigrations.createdAt))
      .limit(50);

    res.json({ migrations });
  } catch (error) {
    console.error("Error fetching migrations:", error);
    res.status(500).json({ error: "Failed to fetch migration history" });
  }
});

// Get user request usage analytics
adminRouter.get("/users/:userId/usage", async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user usage
    const usage = await db
      .select()
      .from(requestUsage)
      .where(eq(requestUsage.userId, userId))
      .orderBy(desc(requestUsage.createdAt))
      .limit(100);

    // Get usage summary by request type
    const usageSummary = usage.reduce((acc, req) => {
      acc[req.requestType] = (acc[req.requestType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Filter current month requests
    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentMonthUsage = usage.filter(r => r.cycleMonth === currentMonth);

    res.json({ 
      totalRequests: currentMonthUsage.length,
      usageSummary,
      recentRequests: currentMonthUsage.slice(0, 20)
    });
  } catch (error) {
    console.error("Error fetching user usage:", error);
    res.status(500).json({ error: "Failed to fetch user usage" });
  }
});