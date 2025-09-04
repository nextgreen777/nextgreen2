import { Router } from "express";
import { db } from "../db";
import { users, plans } from "@shared/schema";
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

// Update user plan
adminRouter.patch("/users/:userId/plan", async (req, res) => {
  try {
    const { userId } = req.params;
    const { planId } = req.body;

    // Verify plan exists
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

    const [updatedUser] = await db
      .update(users)
      .set({ planId })
      .where(eq(users.id, userId))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ 
      message: "User plan updated successfully",
      user: updatedUser 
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
    const { name, price, features } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: "Name and price are required" });
    }

    const planData: InsertPlan = {
      name,
      price: price.toString(),
      features: features || []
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