import { Router } from "express";
import { storage } from "../storage";
import { requireAuth, requireAdmin } from "../middleware";

export const adminRouter = Router();

// Apply auth and admin middleware to all routes
adminRouter.use(requireAuth, requireAdmin);

// Get user by ID
adminRouter.get("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await storage.getUser(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = user;
    res.json({ user: userResponse });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// Update user details
adminRouter.patch("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    const updatedUser = await storage.updateUser(userId, updates);

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = updatedUser;
    res.json({ 
      message: "User updated successfully",
      user: userResponse 
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// Get all plans
adminRouter.get("/plans", async (req, res) => {
  try {
    // Get all available plans from storage
    const planIds = ["plan-free", "plan-monthly", "plan-semester", "plan-annual"];
    const plans = [];
    
    for (const planId of planIds) {
      const plan = await storage.getPlan(planId);
      if (plan) {
        plans.push(plan);
      }
    }

    res.json({ plans });
  } catch (error) {
    console.error("Error fetching plans:", error);
    res.status(500).json({ error: "Failed to fetch plans" });
  }
});

// Basic stats (simplified)
adminRouter.get("/stats", async (req, res) => {
  try {
    res.json({ 
      message: "Detailed stats not available with in-memory storage",
      totalUsers: 1, // Sample user exists
      activeUsers: 1,
      totalPlans: 4
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Simplified endpoints for features not supported by in-memory storage
adminRouter.get("/users", async (req, res) => {
  res.json({ 
    users: [], 
    message: "User listing not available with in-memory storage" 
  });
});

adminRouter.get("/migrations", async (req, res) => {
  res.json({ 
    migrations: [], 
    message: "Migration history not available with in-memory storage" 
  });
});

adminRouter.get("/users/:userId/usage", async (req, res) => {
  res.json({ 
    totalRequests: 0,
    usageSummary: {},
    recentRequests: [],
    message: "Usage tracking not available with in-memory storage"
  });
});