import { Router } from "express";
import { registerUser, loginUser, logoutUser } from "../auth";
import { requireAuth } from "../middleware";
import { activityLogger } from "../activity-logger";
import { storage } from "../storage";

export const authRouter = Router();

// Register
authRouter.post("/register", async (req, res) => {
  try {
    const { email, name, phone, password, role } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({ error: "Email, name and password are required" });
    }

    const user = await registerUser({ email, name, phone, password, role });
    
    // Verifica se existe compra pendente para este email (Kirvano webhook)
    const pendingPurchase = await storage.getPendingPurchaseByEmail(email);
    let planActivated = false;
    
    if (pendingPurchase) {
      console.log(`[REGISTRATION] Found pending purchase for ${email} - Plan: ${pendingPurchase.planType}`);
      
      // Calcula data de expiração baseada no plano
      let expirationDate = new Date();
      if (pendingPurchase.chargeFrequency === 'MONTHLY') {
        expirationDate.setMonth(expirationDate.getMonth() + 1);
      } else if (pendingPurchase.chargeFrequency === 'ANNUALLY') {
        expirationDate.setFullYear(expirationDate.getFullYear() + 1);
      } else {
        expirationDate.setMonth(expirationDate.getMonth() + 1); // Default: 1 mês
      }
      
      // Ativa o plano no usuário
      await storage.updateUser(user.id, {
        planId: pendingPurchase.planType,
        planStartDate: new Date(),
        planExpiresAt: expirationDate,
        requestsUsed: 0,
        cycleStartDate: new Date()
      });
      
      // Marca a compra como processada
      await storage.markPendingPurchaseAsProcessed(pendingPurchase.id, user.id);
      
      planActivated = true;
      console.log(`[REGISTRATION] Plan ${pendingPurchase.planType} activated for ${email}`);
      
      // Log da ativação do plano
      activityLogger.logActivity(
        'PLAN_ACTIVATED',
        user.id,
        `Plano ${pendingPurchase.planType} ativado automaticamente via Kirvano`,
        req.ip || 'Unknown',
        req.get('User-Agent') || 'Unknown',
        { 
          email: user.email, 
          planType: pendingPurchase.planType,
          saleId: pendingPurchase.saleId,
          totalPrice: pendingPurchase.totalPrice
        }
      );
    }
    
    // Log real registration activity
    activityLogger.logActivity(
      'REGISTER',
      user.id,
      `Novo usuário registrado: ${user.name}${planActivated ? ' (com plano ativo)' : ''}`,
      req.ip || 'Unknown',
      req.get('User-Agent') || 'Unknown',
      { email: user.email, planActivated }
    );
    
    res.status(201).json({ 
      message: planActivated ? "Usuário registrado e plano ativado com sucesso!" : "User registered successfully",
      planActivated,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        planId: planActivated ? pendingPurchase?.planType : null
      }
    });
  } catch (error: any) {
    if (error.code === "EMAIL_EXISTS") {
      return res.status(409).json({ error: "Este email já está em uso. Tente outro email." });
    }
    if (error.code === "23505") { // Unique constraint violation (PostgreSQL)
      return res.status(409).json({ error: "Este email já está em uso. Tente outro email." });
    }
    console.error("Registration error:", error);
    res.status(500).json({ error: "Falha no registro. Tente novamente." });
  }
});

// Login
authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const result = await loginUser(email, password);

    if (!result) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check if it's the user's first login
    const isFirstLogin = result.user.isFirstLogin || false;

    // If it's first login, mark as completed
    if (isFirstLogin) {
      try {
        await storage.updateUser(result.user.id, { isFirstLogin: false });
        result.user.isFirstLogin = false; // Update the local object
      } catch (error) {
        console.error("Error updating first login flag:", error);
      }
    }

    // Log real login activity
    activityLogger.logActivity(
      'LOGIN',
      result.user.id,
      `Login realizado com sucesso${isFirstLogin ? ' (primeiro login)' : ''}`,
      req.ip || 'Unknown',
      req.get('User-Agent') || 'Unknown',
      { email: result.user.email, isFirstLogin }
    );

    // Track user activity immediately after login
    const { metricsTracker } = await import("../metrics-tracker");
    metricsTracker.trackUserActivity(result.user.id);

    res.json({
      message: "Login successful",
      token: result.token,
      isFirstLogin,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        planId: result.user.planId,
        isFirstLogin
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// Logout
authRouter.post("/logout", requireAuth, async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      await logoutUser(token);
    }

    // Log real logout activity
    activityLogger.logActivity(
      'LOGOUT',
      req.user?.id || null,
      'Logout realizado',
      req.ip || 'Unknown',
      req.get('User-Agent') || 'Unknown'
    );

    res.json({ message: "Logout successful" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Logout failed" });
  }
});

// Get current user
authRouter.get("/me", requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user!.id,
      email: req.user!.email,
      name: req.user!.name,
      role: req.user!.role,
      planId: req.user!.planId,
      language: req.user!.language,
      timezone: req.user!.timezone,
      currency: req.user!.currency,
      isActive: req.user!.isActive
    }
  });
});