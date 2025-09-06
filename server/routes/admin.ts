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

    // If planId is being updated, calculate plan expiration date
    if (updates.planId) {
      const plan = await storage.getPlan(updates.planId);
      if (plan) {
        const now = new Date();
        const expirationDate = new Date(now);
        expirationDate.setDate(now.getDate() + (plan.cycleDays || 30));
        
        updates.planStartDate = now;
        updates.planExpiresAt = expirationDate;
        updates.requestsUsed = 0; // Reset requests when plan changes
        updates.cycleStartDate = now; // Reset cycle
      }
    }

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

// Update user status (activate/suspend)
adminRouter.patch("/users/:userId/status", async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const updatedUser = await storage.updateUser(userId, { isActive });

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = updatedUser;
    res.json({ 
      message: "User status updated successfully",
      user: userResponse 
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    res.status(500).json({ error: "Failed to update user status" });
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

// Get admin stats
adminRouter.get("/stats", async (req, res) => {
  try {
    const allUsers = await storage.getAllUsers();
    
    const totalUsers = allUsers.length;
    const activeUsers = allUsers.filter(user => user.isActive).length;
    const suspendedUsers = allUsers.filter(user => !user.isActive).length;
    const adminUsers = allUsers.filter(user => user.role === "ADMIN").length;

    const stats = {
      totalUsers,
      activeUsers,
      suspendedUsers,
      adminUsers
    };

    res.json({ stats });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Get all users
adminRouter.get("/users", async (req, res) => {
  try {
    const allUsers = await storage.getAllUsers();
    
    // Remove password hashes from response
    const users = allUsers.map(user => {
      const { passwordHash: _, ...userResponse } = user;
      return userResponse;
    });

    res.json({ users });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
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