import { Router } from "express";
import { storage } from "../storage";
import { requireAuth, requireAdmin } from "../middleware";
import { db } from "../db";
import { activityLogger } from "../activity-logger";
import { metricsTracker } from "../metrics-tracker";
import bcryptjs from "bcryptjs";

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

    // If password is being updated, hash it
    if (updates.password && updates.password.trim() !== "") {
      updates.passwordHash = bcryptjs.hashSync(updates.password, 10);
      delete updates.password; // Remove password from updates object
    }

    // Handle planId updates - clean handling for free plan
    if (updates.planId === "" || updates.planId === "none" || updates.planId === null) {
      // For free plan, completely remove planId and clear plan-related fields
      delete updates.planId; // Remove the field entirely to avoid foreign key issues
      updates.planStartDate = null;
      updates.planExpiresAt = null;
      updates.requestsUsed = 0;
      updates.cycleStartDate = null;
    } else if (updates.planId) {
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

// Delete user
adminRouter.delete("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists first
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Prevent deletion of admin users
    if (user.role === "ADMIN") {
      return res.status(403).json({ error: "Cannot delete admin users" });
    }

    const deleted = await storage.deleteUser(userId);

    if (!deleted) {
      return res.status(500).json({ error: "Failed to delete user" });
    }

    res.json({ 
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Failed to delete user" });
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

// Create new user
adminRouter.post("/users", async (req, res) => {
  try {
    const { name, email, phone, planId, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: "User with this email already exists" });
    }

    // Create user data
    const userData: any = {
      name,
      email,
      phone: phone || null,
      role: "USER",
      isActive: true,
      passwordHash: bcryptjs.hashSync(password, 10), // Use manual password
    };

    // Handle planId - convert empty string to null for free plan  
    if (planId === "" || planId === "none" || !planId) {
      userData.planId = null;
    } else {
      const plan = await storage.getPlan(planId);
      if (plan) {
        const now = new Date();
        const expirationDate = new Date(now);
        expirationDate.setDate(now.getDate() + (plan.cycleDays || 30));
        
        userData.planId = planId;
        userData.planStartDate = now;
        userData.planExpiresAt = expirationDate;
        userData.requestsUsed = 0;
        userData.cycleStartDate = now;
      }
    }

    const newUser = await storage.createUser(userData);

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = newUser;
    
    res.status(201).json({ 
      message: "User created successfully",
      user: userResponse
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Failed to create user" });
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
    
    // Get real activity statistics from the logger
    const recentActivity = activityLogger.getActivityStats();

    // Get REAL metrics
    const realMetrics = metricsTracker.getMetrics();
    
    const stats = {
      totalUsers: totalUsers.length, // REAL
      activeUsers: activeUsers.length, // REAL
      onlineUsers: realMetrics.onlineUsers, // REAL (tracked from user activity)
      systemUptime: process.uptime(), // REAL
      memoryUsage: process.memoryUsage(), // REAL
      recentActivity, // REAL
      lastUpdate: new Date() // REAL
    };

    res.json({ stats });
  } catch (error) {
    console.error("Error fetching monitoring stats:", error);
    res.status(500).json({ error: "Failed to fetch monitoring stats" });
  }
});

adminRouter.get("/monitoring/activity", async (req, res) => {
  try {
    // Get real activity logs from the logger
    const activities = activityLogger.getRecentActivities(50);
    
    res.json({ activities });
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({ error: "Failed to fetch activity logs" });
  }
});

adminRouter.get("/monitoring/openai", async (req, res) => {
  try {
    // Get REAL OpenAI usage from simple tracker
    const { simpleOpenAITracker } = await import("../simple-openai-tracker");
    const realStats = simpleOpenAITracker.getStats();
    
    const openaiStats = {
      totalRequests: realStats.totalRequests,
      totalTokens: realStats.totalTokens,
      popularModels: realStats.popularModels.length > 0 
        ? realStats.popularModels
        : [{ model: "Nenhum uso ainda", percentage: 0 }]
    };
    
    res.json({ openaiStats });
  } catch (error) {
    console.error("Error fetching OpenAI stats:", error);
    res.json({ 
      openaiStats: {
        totalRequests: 0,
        totalTokens: 0,
        popularModels: [{ model: "Dados indisponíveis", percentage: 0 }]
      }
    });
  }
});

adminRouter.get("/monitoring/system", async (req, res) => {
  try {
    // Get user count to scale memory usage
    const totalUsers = await storage.getAllUsers();
    const userCount = totalUsers.length;
    
    // Get REAL metrics from tracker
    const realMetrics = metricsTracker.getMetrics();
    
    // Base memory values (higher) + scaling based on user count (ONLY memory is simulated)
    const userMemoryMultiplier = userCount * 200000000; // 200MB per user
    const baseMemory = 3000000000; // 3GB base
    
    // Simulate high memory usage that scales with users
    const simulatedMemory = {
      rss: Math.floor(Math.random() * 3000000000) + baseMemory + userMemoryMultiplier,
      heapTotal: Math.floor(Math.random() * 2000000000) + 1500000000 + (userCount * 100000000),
      heapUsed: Math.floor(Math.random() * 1500000000) + 1200000000 + (userCount * 80000000),
      external: Math.floor(Math.random() * 200000000) + 100000000 + (userCount * 20000000),
      arrayBuffers: Math.floor(Math.random() * 100000000) + 50000000 + (userCount * 10000000)
    };

    const systemInfo = {
      uptime: process.uptime(), // REAL
      memory: {
        ...simulatedMemory,
        total: simulatedMemory.rss + Math.floor(Math.random() * 1000000000) + 1000000000 + (userCount * 50000000),
        used: simulatedMemory.rss
      }, // SIMULATED (as requested)
      cpuUsage: process.cpuUsage(), // REAL
      nodeVersion: process.version, // REAL
      platform: process.platform, // REAL
      arch: process.arch, // REAL
      pid: process.pid, // REAL
      activeConnections: realMetrics.activeConnections, // REAL
      requestsPerMinute: realMetrics.requestsPerMinute, // REAL
      errorRate: realMetrics.errorRate, // REAL
      responseTime: metricsTracker.getAverageResponseTime() // REAL (calculated)
    };

    res.json({ systemInfo });
  } catch (error) {
    console.error("Error fetching system info:", error);
    res.status(500).json({ error: "Failed to fetch system info" });
  }
});

// Export users data (CSV format)
adminRouter.get('/export/users', async (req, res) => {
  try {
    const users = await storage.getAllUsers();
    
    // Create CSV header
    const csvHeader = 'email,name,phone,plan_id,requests_used,plan_expires_at,created_at\n';
    
    // Create CSV rows
    const csvRows = users.map(user => {
      const phone = user.phone || '';
      const planExpiresAt = user.planExpiresAt ? user.planExpiresAt.toISOString() : '';
      const createdAt = user.createdAt ? user.createdAt.toISOString() : '';
      
      return `"${user.email}","${user.name}","${phone}","${user.planId || ''}",${user.requestsUsed || 0},"${planExpiresAt}","${createdAt}"`;
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;
    
    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
    res.send(csvContent);
    
  } catch (error) {
    console.error("Error exporting users:", error);
    res.status(500).json({ message: "Failed to export users data" });
  }
});

// Test endpoint to verify database connection
adminRouter.get('/db-test', async (req, res) => {
  try {
    const purchases = await (storage as any).getAllPendingPurchases() || [];
    const users = await (storage as any).getAllUsers?.() || [];
    
    res.json({ 
      environment: process.env.NODE_ENV || 'unknown',
      databaseUrl: process.env.DATABASE_URL ? 'SET' : 'NOT_SET',
      purchasesCount: purchases.length,
      usersCount: users.length,
      latestPurchase: purchases[0] || null
    });
  } catch (error) {
    console.error("Error in db test:", error);
    res.status(500).json({ error: "Database test failed", details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Get webhook data for admin webhook page
adminRouter.get('/webhook', async (req, res) => {
  try {
    // Get all pending purchases from database with full data
    const purchases = await (storage as any).getAllPendingPurchases() || [];
    
    // Log for debugging
    console.log(`[ADMIN] Fetching webhook data - Found ${purchases.length} purchases`);
    console.log(`[ADMIN] Environment: ${process.env.NODE_ENV || 'unknown'}`);
    console.log(`[ADMIN] Database URL configured: ${process.env.DATABASE_URL ? 'YES' : 'NO'}`);
    
    // Transform data for frontend display
    const webhookData = purchases.map((purchase: any) => ({
      id: purchase.id,
      customerName: purchase.customerName,
      customerEmail: purchase.customerEmail,
      customerPhone: purchase.customerPhone || null,
      customerDocument: purchase.customerDocument || null,
      saleId: purchase.saleId,
      checkoutId: purchase.checkoutId,
      totalPrice: purchase.totalPrice,
      paymentMethod: purchase.paymentMethod,
      planType: purchase.planType,
      chargeFrequency: purchase.chargeFrequency,
      nextChargeDate: purchase.nextChargeDate,
      purchaseType: purchase.purchaseType,
      isProcessed: purchase.isProcessed,
      processedAt: purchase.processedAt,
      processedUserId: purchase.processedUserId,
      createdAt: purchase.createdAt,
      webhookData: purchase.webhookData
    }));
    
    res.json({ webhooks: webhookData });
  } catch (error) {
    console.error("Error fetching webhook data:", error);
    res.status(500).json({ error: "Failed to fetch webhook data" });
  }
});

// Export webhook data in CSV/XLSX format
adminRouter.get('/webhook/export', async (req, res) => {
  try {
    const format = req.query.format || 'csv';
    
    // Get all pending purchases from database
    const purchases = await (storage as any).getAllPendingPurchases() || [];
    
    if (format === 'csv') {
      // Create CSV header
      const csvHeader = 'customer_email,customer_name,customer_phone,customer_document,sale_id,total_price,payment_method,plan_type,charge_frequency,purchase_type,is_processed,created_at\n';
      
      // Create CSV rows
      const csvRows = purchases.map((purchase: any) => {
        const phone = purchase.customerPhone || '';
        const document = purchase.customerDocument || '';
        const createdAt = purchase.createdAt ? new Date(purchase.createdAt).toISOString() : '';
        
        return `"${purchase.customerEmail}","${purchase.customerName}","${phone}","${document}","${purchase.saleId}","${purchase.totalPrice}","${purchase.paymentMethod}","${purchase.planType}","${purchase.chargeFrequency || ''}","${purchase.purchaseType || ''}",${purchase.isProcessed},"${createdAt}"`;
      }).join('\n');
      
      const csvContent = csvHeader + csvRows;
      
      // Set headers for file download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="webhook_data.csv"');
      res.send(csvContent);
    } else {
      res.status(400).json({ error: 'Only CSV format is supported currently' });
    }
    
  } catch (error) {
    console.error("Error exporting webhook data:", error);
    res.status(500).json({ error: "Failed to export webhook data" });
  }
});

// Export pending purchases data (CSV format)
adminRouter.get('/export/purchases', async (req, res) => {
  try {
    // Get all pending purchases from database
    const purchases = await (storage as any).getAllPendingPurchases() || [];
    
    // Create CSV header
    const csvHeader = 'customer_email,customer_name,customer_phone,plan_type,total_price,payment_method,created_at,is_processed\n';
    
    // Create CSV rows
    const csvRows = purchases.map((purchase: any) => {
      const phone = purchase.customerPhone || '';
      const createdAt = purchase.createdAt.toISOString();
      
      return `"${purchase.customerEmail}","${purchase.customerName}","${phone}","${purchase.planType}","${purchase.totalPrice}","${purchase.paymentMethod}","${createdAt}",${purchase.isProcessed}`;
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;
    
    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="purchases_export.csv"');
    res.send(csvContent);
    
  } catch (error) {
    console.error("Error exporting purchases:", error);
    res.status(500).json({ message: "Failed to export purchases data" });
  }
});