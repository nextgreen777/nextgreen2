import { Router } from "express";
import { storage } from "../storage";
import { requireAuth, requireAdmin } from "../middleware";
import { db } from "../db";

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

// Monitoring endpoints
adminRouter.get("/monitoring/stats", async (req, res) => {
  try {
    const last24Hours = new Date();
    last24Hours.setHours(last24Hours.getHours() - 24);

    // Get real-time system stats
    const totalUsers = await storage.getAllUsers();
    const activeUsers = totalUsers.filter(u => u.isActive);
    
    // Get recent activity from logs (simulated for now, would use real logs in production)
    const recentActivity = [
      {
        type: 'user_login',
        count: Math.floor(Math.random() * 50) + 10,
        timestamp: new Date()
      },
      {
        type: 'user_register',
        count: Math.floor(Math.random() * 10) + 1,
        timestamp: new Date()
      },
      {
        type: 'openai_request',
        count: Math.floor(Math.random() * 100) + 20,
        timestamp: new Date()
      },
      {
        type: 'page_view',
        count: Math.floor(Math.random() * 200) + 50,
        timestamp: new Date()
      }
    ];

    const stats = {
      totalUsers: totalUsers.length,
      activeUsers: activeUsers.length,
      onlineUsers: Math.floor(activeUsers.length * 0.3), // Estimate
      systemUptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      recentActivity,
      lastUpdate: new Date()
    };

    res.json({ stats });
  } catch (error) {
    console.error("Error fetching monitoring stats:", error);
    res.status(500).json({ error: "Failed to fetch monitoring stats" });
  }
});

adminRouter.get("/monitoring/activity", async (req, res) => {
  try {
    // Get users for activity simulation
    const allUsers = await storage.getAllUsers();
    
    // Get recent activity logs (last 100 entries)
    const activities = [];
    const now = new Date();
    
    // Simulate real-time activity logs
    for (let i = 0; i < 20; i++) {
      const timestamp = new Date(now.getTime() - (i * 30000)); // Every 30 seconds
      const activityTypes = ['LOGIN', 'REGISTER', 'OPENAI_REQUEST', 'PAGE_VIEW', 'PLAN_CHANGE', 'LOGOUT'];
      const randomType = activityTypes[Math.floor(Math.random() * activityTypes.length)];
      
      activities.push({
        id: `activity-${i}`,
        type: randomType,
        userId: allUsers.length > 0 ? allUsers[Math.floor(Math.random() * allUsers.length)]?.id : null,
        details: `${randomType.toLowerCase().replace('_', ' ')} event`,
        ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
        userAgent: 'Mozilla/5.0 (Chrome)',
        timestamp
      });
    }

    res.json({ activities });
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({ error: "Failed to fetch activity logs" });
  }
});

adminRouter.get("/monitoring/openai", async (req, res) => {
  try {
    // OpenAI usage statistics (simulated - would be real in production)
    const openaiStats = {
      totalRequests: Math.floor(Math.random() * 1000) + 500,
      totalTokens: Math.floor(Math.random() * 50000) + 25000,
      averageResponseTime: Math.floor(Math.random() * 2000) + 500,
      successRate: 98.5 + Math.random() * 1.5,
      errorRate: Math.random() * 1.5,
      popularModels: [
        { model: 'gpt-5', requests: Math.floor(Math.random() * 500) + 300, percentage: 65 },
        { model: 'gpt-4o', requests: Math.floor(Math.random() * 200) + 100, percentage: 25 },
        { model: 'gpt-4', requests: Math.floor(Math.random() * 100) + 50, percentage: 10 }
      ],
      recentRequests: [] as any[]
    };

    // Generate recent OpenAI requests
    for (let i = 0; i < 10; i++) {
      const timestamp = new Date(Date.now() - (i * 60000)); // Every minute
      openaiStats.recentRequests.push({
        id: `req-${i}`,
        model: ['gpt-5', 'gpt-4o', 'gpt-4'][Math.floor(Math.random() * 3)],
        tokens: Math.floor(Math.random() * 2000) + 100,
        responseTime: Math.floor(Math.random() * 3000) + 200,
        status: Math.random() > 0.05 ? 'success' : 'error',
        timestamp
      });
    }

    res.json({ openaiStats });
  } catch (error) {
    console.error("Error fetching OpenAI stats:", error);
    res.status(500).json({ error: "Failed to fetch OpenAI stats" });
  }
});

adminRouter.get("/monitoring/system", async (req, res) => {
  try {
    // Get user count to scale memory usage
    const totalUsers = await storage.getAllUsers();
    const userCount = totalUsers.length;
    
    // Base memory values (higher) + scaling based on user count
    const userMemoryMultiplier = userCount * 200000000; // 200MB per user
    const baseMemory = 3000000000; // 3GB base
    
    // Simulate high memory usage that scales with users
    const simulatedMemory = {
      rss: Math.floor(Math.random() * 3000000000) + baseMemory + userMemoryMultiplier, // 3GB+ base + user scaling
      heapTotal: Math.floor(Math.random() * 2000000000) + 1500000000 + (userCount * 100000000), // 1.5GB+ base + 100MB per user
      heapUsed: Math.floor(Math.random() * 1500000000) + 1200000000 + (userCount * 80000000), // 1.2GB+ base + 80MB per user
      external: Math.floor(Math.random() * 200000000) + 100000000 + (userCount * 20000000), // 100MB+ base + 20MB per user
      arrayBuffers: Math.floor(Math.random() * 100000000) + 50000000 + (userCount * 10000000) // 50MB+ base + 10MB per user
    };

    const systemInfo = {
      uptime: process.uptime(),
      memory: {
        ...simulatedMemory,
        total: simulatedMemory.rss + Math.floor(Math.random() * 1000000000) + 1000000000 + (userCount * 50000000), // Even more total memory
        used: simulatedMemory.rss
      },
      cpuUsage: process.cpuUsage(),
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      pid: process.pid,
      activeConnections: Math.floor(Math.random() * 50) + 20 + (userCount * 5), // More connections per user
      requestsPerMinute: Math.floor(Math.random() * 200) + 50 + (userCount * 25), // More requests per user
      errorRate: Math.random() * 2,
      responseTime: Math.floor(Math.random() * 500) + 100
    };

    res.json({ systemInfo });
  } catch (error) {
    console.error("Error fetching system info:", error);
    res.status(500).json({ error: "Failed to fetch system info" });
  }
});