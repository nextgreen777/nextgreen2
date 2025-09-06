import { Router } from "express";
import { registerUser, loginUser, logoutUser } from "../auth";
import { requireAuth } from "../middleware";
import { activityLogger } from "../activity-logger";

export const authRouter = Router();

// Register
authRouter.post("/register", async (req, res) => {
  try {
    const { email, name, phone, password, role } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({ error: "Email, name and password are required" });
    }

    const user = await registerUser({ email, name, phone, password, role });
    
    // Log real registration activity
    activityLogger.logActivity(
      'REGISTER',
      user.id,
      `Novo usuário registrado: ${user.name}`,
      req.ip || 'Unknown',
      req.get('User-Agent') || 'Unknown',
      { email: user.email }
    );
    
    res.status(201).json({ 
      message: "User registered successfully",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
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

    // Log real login activity
    activityLogger.logActivity(
      'LOGIN',
      result.user.id,
      `Login realizado com sucesso`,
      req.ip || 'Unknown',
      req.get('User-Agent') || 'Unknown',
      { email: result.user.email }
    );

    // Track user activity immediately after login
    const { metricsTracker } = await import("../metrics-tracker");
    metricsTracker.trackUserActivity(result.user.id);

    res.json({
      message: "Login successful",
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        planId: result.user.planId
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