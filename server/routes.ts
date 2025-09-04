import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertChartAnalysisSchema, insertTradeJournalSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Simple password check (in production, use bcrypt)
      if (user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Don't send password in response
      const { password: _, ...userResponse } = user;
      res.json({ user: userResponse });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      
      // Don't send password in response
      const { password: _, ...userResponse } = user;
      res.status(201).json({ user: userResponse });
    } catch (error) {
      res.status(400).json({ message: "Registration failed" });
    }
  });

  // User routes
  app.get("/api/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.patch("/api/user/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Chart analysis routes
  app.get("/api/analyses/:userId", async (req, res) => {
    try {
      const analyses = await storage.getChartAnalyses(req.params.userId);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ message: "Failed to get analyses" });
    }
  });

  app.post("/api/analyses", async (req, res) => {
    try {
      // Mock AI analysis for demo purposes
      const analysisTypes = {
        swing: {
          patterns: ["Cup & Handle", "Bull Flag", "Ascending Triangle", "Double Bottom", "Head & Shoulders"],
          timeframes: ["4H", "Daily", "Weekly"],
          riskRewards: ["1.5", "2.0", "2.5", "3.0"]
        },
        scalp: {
          patterns: ["Support Bounce", "Resistance Break", "Flag Pattern", "Momentum Play"],
          timeframes: ["1M", "5M", "15M"],
          riskRewards: ["1.0", "1.5", "2.0"]
        }
      };

      const type = req.body.type || "swing";
      const typeConfig = analysisTypes[type as keyof typeof analysisTypes];
      
      const mockAnalysis = {
        confidence: Math.floor(Math.random() * 30) + 70, // 70-99%
        pattern: typeConfig.patterns[Math.floor(Math.random() * typeConfig.patterns.length)],
        recommendation: Math.random() > 0.3 ? "BUY" : "SELL",
        entryPrice: (Math.random() * 10000 + 40000).toFixed(2),
        stopLoss: (Math.random() * 10000 + 35000).toFixed(2),
        takeProfit: (Math.random() * 10000 + 50000).toFixed(2),
        riskReward: typeConfig.riskRewards[Math.floor(Math.random() * typeConfig.riskRewards.length)],
        timeframe: typeConfig.timeframes[Math.floor(Math.random() * typeConfig.timeframes.length)],
        volume: Math.random() > 0.5 ? "High" : "Average",
        sentiment: Math.random() > 0.4 ? "Bullish" : "Bearish"
      };

      const analysisData = {
        ...req.body,
        analysis: mockAnalysis,
        confidence: mockAnalysis.confidence,
        pattern: mockAnalysis.pattern,
        recommendation: mockAnalysis.recommendation,
        entryPrice: mockAnalysis.entryPrice,
        stopLoss: mockAnalysis.stopLoss,
        takeProfit: mockAnalysis.takeProfit,
        riskReward: mockAnalysis.riskReward,
      };

      const validatedData = insertChartAnalysisSchema.parse(analysisData);
      const analysis = await storage.createChartAnalysis(validatedData);
      res.status(201).json(analysis);
    } catch (error) {
      res.status(400).json({ message: "Failed to create analysis" });
    }
  });

  // Trade journal routes
  app.get("/api/journal/:userId", async (req, res) => {
    try {
      const entries = await storage.getTradeJournals(req.params.userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get journal entries" });
    }
  });

  app.post("/api/journal", async (req, res) => {
    try {
      const entryData = insertTradeJournalSchema.parse(req.body);
      const entry = await storage.createTradeJournal(entryData);
      res.status(201).json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to create journal entry" });
    }
  });

  app.patch("/api/journal/:id", async (req, res) => {
    try {
      const updates = req.body;
      const entry = await storage.updateTradeJournal(req.params.id, updates);
      
      if (!entry) {
        return res.status(404).json({ message: "Journal entry not found" });
      }
      
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update journal entry" });
    }
  });

  app.delete("/api/journal/:id", async (req, res) => {
    try {
      const success = await storage.deleteTradeJournal(req.params.id);
      
      if (!success) {
        return res.status(404).json({ message: "Journal entry not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete journal entry" });
    }
  });

  // Learning progress routes
  app.get("/api/learning/:userId", async (req, res) => {
    try {
      const progress = await storage.getLearningProgress(req.params.userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to get learning progress" });
    }
  });

  app.post("/api/learning/complete", async (req, res) => {
    try {
      const { userId, topicId, completed } = req.body;
      const progress = await storage.updateLearningProgress(userId, topicId, completed);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to update learning progress" });
    }
  });

  // File upload simulation (in production, use proper file storage)
  app.post("/api/upload", async (req, res) => {
    try {
      // Mock file upload - return a simulated URL
      const mockUrl = `https://screentrade-charts.example.com/${Date.now()}-chart.png`;
      res.json({ url: mockUrl });
    } catch (error) {
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Market data simulation
  app.get("/api/market/sentiment", async (req, res) => {
    try {
      const sentiment = {
        overall: Math.random() > 0.5 ? "Bullish" : "Bearish",
        confidence: Math.floor(Math.random() * 40) + 60,
        volume: Math.random() > 0.6 ? "High" : "Average",
        tradersOnline: Math.floor(Math.random() * 200) + 800,
        weeklyAnalysis: "Market sentiment is bullish with strong momentum",
        newContent: "Advanced pattern recognition guide now available"
      };
      res.json(sentiment);
    } catch (error) {
      res.status(500).json({ message: "Failed to get market data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
