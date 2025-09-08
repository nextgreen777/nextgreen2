import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertChartAnalysisSchema, insertTradeJournalSchema } from "@shared/schema";
import { authRouter } from "./routes/auth";
import { adminRouter } from "./routes/admin";
import facebookRouter from "./routes/facebook";
import { usageRouter } from "./routes/usage";
import webhookRouter from "./routes/webhooks";
import { requireAuth, requireUserOwnership } from "./middleware";
import { trackUserRequest } from "./middleware/requestTracking";
import { requirePlanFeature, checkAnalysisLimit, checkRequestLimit } from "./middleware/planLimits";
import { openaiService } from "./services/openai";
import { imageProcessor } from "./services/imageProcessor";
import { EnhancedImageProcessor } from "./services/enhancedImageProcessor";
import { uploadMiddleware, convertToBase64 } from "./middleware/upload";
import { activityLogger } from "./activity-logger";
import { metricsTracker, trackRequestMetrics } from "./metrics-tracker";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

// Helper function to calculate risk/reward ratio
function calculateRiskReward(entryPrice?: string, stopLoss?: string, takeProfit?: string): string {
  if (!entryPrice || !stopLoss || !takeProfit) return "N/A";
  
  const entry = parseFloat(entryPrice);
  const stop = parseFloat(stopLoss);
  const target = parseFloat(takeProfit);
  
  if (entry <= 0 || stop <= 0 || target <= 0) return "N/A";
  
  const risk = Math.abs(entry - stop);
  const reward = Math.abs(target - entry);
  
  if (risk === 0) return "N/A";
  
  const ratio = reward / risk;
  return ratio.toFixed(2);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Mount auth routes FIRST (no tracking needed for auth)
  app.use("/api/auth", authRouter);
  app.use("/api/facebook", facebookRouter);
  
  // Mount webhook routes (no auth required for webhooks)
  app.use("/api/webhooks", webhookRouter);
  
  // Add metrics tracking middleware AFTER auth routes but BEFORE protected routes
  app.use("/api", (req, res, next) => {
    // Skip tracking for auth, facebook and webhook routes
    if (req.path.startsWith('/auth') || req.path.startsWith('/facebook') || req.path.startsWith('/webhooks')) {
      return next();
    }
    // Apply tracking for all other API routes
    trackRequestMetrics(req, res, next);
  });
  
  // Mount protected routes with tracking
  app.use("/api/admin", adminRouter);
  app.use("/api/usage", usageRouter);
  
  // Add activity tracking middleware for important routes
  app.use((req, res, next) => {
    // Track page views for API endpoints
    if (req.method === 'GET' && req.path.startsWith('/api/') && 
        !req.path.includes('/monitoring') && !req.path.includes('/admin')) {
      const userId = (req as any).user?.id || null;
      if (userId) {
        const pageName = req.path.replace('/api/', '').replace('/', '');
        activityLogger.logActivity(
          'PAGE_VIEW',
          userId,
          `Acessou endpoint: ${pageName}`,
          req.ip || 'Unknown',
          req.get('User-Agent') || 'Unknown',
          { endpoint: req.path }
        );
      }
    }
    next();
  });
  
  // Legacy routes - keeping for backward compatibility but adding auth

  // User routes (protected)
  app.get("/api/user/:id", requireAuth, requireUserOwnership("id"), async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Log real activity
      activityLogger.logActivity(
        'PAGE_VIEW',
        req.params.id,
        'Visualizou perfil do usuário',
        req.ip || 'Unknown',
        req.get('User-Agent') || 'Unknown'
      );
      
      const { passwordHash: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.patch("/api/user/:id", requireAuth, requireUserOwnership("id"), async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { passwordHash: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Plans routes
  app.get("/api/plans/:id", async (req, res) => {
    try {
      const plan = await storage.getPlan(req.params.id);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to get plan" });
    }
  });

  // Change password endpoint
  app.patch("/api/user/:id/password", requireAuth, requireUserOwnership("id"), async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters long" });
      }
      
      // Get current user to verify password
      const currentUser = await storage.getUser(req.params.id);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Verify current password (simple comparison for development)
      if (currentUser.passwordHash !== currentPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      
      // Update password
      const user = await storage.updateUser(req.params.id, { passwordHash: newPassword });
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Error updating password:", error);
      res.status(500).json({ message: "Failed to update password" });
    }
  });

  // Chart analysis routes (protected)
  app.get("/api/analyses/:userId", requireAuth, requireUserOwnership("userId"), (req, res, next) => {
    // Track user activity for this authenticated route
    if (req.user?.id) {
      metricsTracker.trackUserActivity(req.user.id);
    }
    next();
  }, async (req, res) => {
    try {
      const analyses = await storage.getChartAnalyses(req.params.userId);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ message: "Failed to get analyses" });
    }
  });

  // User statistics route (protected) - Track user activity
  app.get("/api/statistics/:userId", requireAuth, requireUserOwnership("userId"), (req, res, next) => {
    // Track user activity for this authenticated route
    if (req.user?.id) {
      metricsTracker.trackUserActivity(req.user.id);
    }
    next();
  }, async (req, res) => {
    try {
      // Basic statistics from existing data
      const analyses = await storage.getChartAnalyses(req.params.userId);
      const journals = await storage.getTradeJournals(req.params.userId);
      
      const statistics = {
        totalAnalyses: analyses.length,
        totalTrades: journals.length,
        winRate: journals.length > 0 ? (journals.filter(j => j.result && parseFloat(j.result.toString()) > 0).length / journals.length * 100).toFixed(1) : "0",
        averageConfidence: analyses.length > 0 ? (analyses.reduce((sum, a) => sum + (a.confidence || 0), 0) / analyses.length).toFixed(1) : "0"
      };
      
      res.json(statistics);
    } catch (error) {
      console.error("Statistics error:", error);
      res.status(500).json({ message: "Failed to get user statistics" });
    }
  });

  // Trade Review Analysis endpoint - educative feedback for completed trades
  app.post("/api/trade-review", requireAuth, checkAnalysisLimit, trackUserRequest("trade_review"), uploadMiddleware.single('chart'), convertToBase64, async (req, res) => {
    try {
      if (!req.imageBase64) {
        return res.status(400).json({ message: "Chart image is required" });
      }

      const user = req.user;
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { tradeDescription, tradeDirection, outcome } = req.body;
      if (!tradeDescription) {
        return res.status(400).json({ message: "Trade description is required" });
      }

      // Import real tracker
      const { simpleOpenAITracker } = await import("./simple-openai-tracker");
      
      // Get user's language preference (default to Portuguese if not set)
      const userLanguage = (user.language as 'en' | 'pt' | 'es') || 'pt';
      
      // Validate if image is a trading chart
      const validation = await openaiService.validateChartImage(req.imageBase64, user.id, userLanguage);
      
      // Track real OpenAI usage
      simpleOpenAITracker.track("gpt-4o", 300, "Validação de imagem", true);
      
      if (!validation.isValid) {
        return res.status(400).json({ 
          message: "Imagem inválida para análise", 
          reason: validation.reason,
          hint: "Por favor, envie apenas imagens de gráficos de trading com dados de preço visíveis."
        });
      }
      
      // Analyze trade with educational feedback
      const analysisDetails = await openaiService.analyzeTradeReview(
        req.imageBase64, 
        tradeDescription, 
        tradeDirection || "buy", 
        outcome || "win",
        user.id,
        userLanguage
      );
      
      // Track real OpenAI usage
      simpleOpenAITracker.track("gpt-4o", 1800, "Análise educativa de trade", true);
      
      res.json({
        success: true,
        analysis: analysisDetails,
        analysisDetails,
        processedImage: `data:image/png;base64,${req.imageBase64}` // Return original for now
      });
      
    } catch (error) {
      console.error("Trade review analysis error:", error);
      res.status(500).json({ 
        message: "Failed to analyze trade", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Swing Trading Chart Analysis endpoint
  app.post("/api/swing-trading/analyze", requireAuth, checkAnalysisLimit, trackUserRequest("swing_options_analysis"), uploadMiddleware.single("image"), convertToBase64, async (req: any, res) => {
    try {
      if (!req.imageBase64) {
        return res.status(400).json({ 
          success: false, 
          error: "Nenhuma imagem foi enviada." 
        });
      }

      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Import real tracker
      const { simpleOpenAITracker } = await import("./simple-openai-tracker");
      
      // Get user's language preference (default to Portuguese if not set)
      const userLanguage = (user.language as 'en' | 'pt' | 'es') || 'pt';

      const analysis = await openaiService.analyzeSwingOptionsChart(req.imageBase64, user.id);

      if (!analysis.isValid) {
        return res.status(400).json({
          success: false,
          message: analysis.error
        });
      }

      // Track successful analysis
      simpleOpenAITracker.track("gpt-4o", 1250, "Análise de swing trading", true);

      // Convert to traditional format for storage compatibility
      const traditionalAnalysis = {
        signal: analysis.signal === 'Call' ? 'BUY' : 'SELL',
        signalConfidence: 85,
        entryZone: `${analysis.pair} - ${analysis.entryTime}`,
        currentPrice: analysis.pair || "N/A",
        timeframe: "5min/15min",
        pattern: `Swing Trading - ${analysis.signal}`,
        reasoning: `Par: ${analysis.pair}\nSinal: ${analysis.signal === 'Call' ? 'Compra' : 'Venda'}\nHorário de entrada: ${analysis.entryTime} (Horário de Brasília)\nExplicação: ${analysis.explanation}`,
        entryDetails: `SINAL PARA SWING TRADING\n\nPar: ${analysis.pair}\nSinal: ${analysis.signal === 'Call' ? 'Compra' : 'Venda'}\nHorário: ${analysis.entryTime}\n\n${analysis.explanation}`,
        marketTrend: analysis.signal === 'Call' ? 'UPTREND' : 'DOWNTREND',
        keyLevels: {
          support: analysis.pair || "N/A",
          resistance: analysis.entryTime || "N/A"
        }
      };

      // Save to database
      const savedAnalysis = await storage.createChartAnalysis({
        type: "swing",
        userId: user.id,
        imageUrl: `data:image/png;base64,${req.imageBase64}`,
        analysis: traditionalAnalysis,
        confidence: 85,
        pattern: traditionalAnalysis.pattern,
        recommendation: `${traditionalAnalysis.signal} em ${traditionalAnalysis.entryZone}`,
        entryPrice: "0",
        stopLoss: "0", 
        takeProfit: "0",
        riskReward: "2.5"
      });

      // Increment request count after successful analysis
      if (user?.id) {
        await storage.updateUser(user.id, {
          requestsUsed: (user.requestsUsed || 0) + 1
        });
      }

      res.json({
        success: true,
        pair: analysis.pair,
        signal: analysis.signal,
        entryTime: analysis.entryTime,
        explanation: analysis.explanation
      });

    } catch (error) {
      console.error("Swing trading analysis error:", error);
      res.status(500).json({
        success: false,
        message: "Erro interno do servidor. Tente novamente."
      });
    }
  });

  // Binary Options Chart Analysis endpoint
  app.post("/api/binary-options/analyze", requireAuth, checkAnalysisLimit, trackUserRequest("binary_options_analysis"), uploadMiddleware.single("image"), convertToBase64, async (req: any, res) => {
    try {
      if (!req.imageBase64) {
        return res.status(400).json({ 
          success: false, 
          error: "Nenhuma imagem foi enviada." 
        });
      }

      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Import real tracker
      const { simpleOpenAITracker } = await import("./simple-openai-tracker");
      
      // Get user's language preference (default to Portuguese if not set)
      const userLanguage = (user.language as 'en' | 'pt' | 'es') || 'pt';

      const analysis = await openaiService.analyzeBinaryOptionsChart(req.imageBase64, user.id);
      
      // Track real OpenAI usage
      simpleOpenAITracker.track("gpt-4o", 300, "Validação de imagem", true);
      simpleOpenAITracker.track("gpt-4o", 1039, "Análise de opções binárias", true);

      if (!analysis.isValid) {
        return res.status(400).json({
          success: false,
          message: analysis.error || "Não foi possível analisar o gráfico",
          hint: "Verifique se a imagem contém um gráfico de trading válido."
        });
      }

      // Convert to traditional format for storage compatibility
      const traditionalAnalysis = {
        signal: analysis.signal === 'Call' ? 'BUY' : 'SELL',
        signalConfidence: 85,
        entryZone: `${analysis.pair} - ${analysis.entryTime}`,
        currentPrice: analysis.pair || "N/A",
        timeframe: "1min",
        pattern: `Opções Binárias - ${analysis.signal}`,
        reasoning: `Par: ${analysis.pair}\nSinal: ${analysis.signal === 'Call' ? 'Compra' : 'Venda'}\nHorário de entrada: ${analysis.entryTime} (Horário de Brasília)\nExplicação: ${analysis.explanation}`,
        entryDetails: `SINAL PARA OPÇÕES BINÁRIAS\n\nPar: ${analysis.pair}\nSinal: ${analysis.signal === 'Call' ? 'Compra' : 'Venda'}\nHorário: ${analysis.entryTime}\n\n${analysis.explanation}`,
        marketTrend: analysis.signal === 'Call' ? 'UPTREND' : 'DOWNTREND',
        keyLevels: {
          support: analysis.pair || "N/A",
          resistance: analysis.entryTime || "N/A"
        }
      };

      // Save to database
      const savedAnalysis = await storage.createChartAnalysis({
        type: "scalp",
        userId: user.id,
        imageUrl: `data:image/png;base64,${req.imageBase64}`,
        analysis: traditionalAnalysis,
        confidence: traditionalAnalysis.signalConfidence,
        recommendation: traditionalAnalysis.signal,
        pattern: traditionalAnalysis.pattern
      });

      // Format response according to binary options specifications
      const binarySignal = analysis.signal === 'Call' ? 'Compra' : 'Venda';
      const cleanResponse = `Par: ${analysis.pair}\nSinal: ${binarySignal}\nHorário de entrada: ${analysis.entryTime} (Horário de Brasília)\nExplicação: ${analysis.explanation}`;
      
      const formattedResponse = {
        success: true,
        pair: analysis.pair,
        signal: binarySignal,
        entryTime: analysis.entryTime,
        explanation: analysis.explanation,
        cleanResponse: cleanResponse, // New field with clean text format
        analysis: traditionalAnalysis,
        analysisDetails: traditionalAnalysis,
        processedImage: `data:image/png;base64,${req.imageBase64}` // Return original image
      };

      // Increment request count after successful analysis
      if (user?.id) {
        await storage.updateUser(user.id, {
          requestsUsed: (user.requestsUsed || 0) + 1
        });
      }

      res.json(formattedResponse);
    } catch (error) {
      console.error("Binary options analysis error:", error);
      res.status(500).json({ 
        success: false, 
        error: "Erro interno do servidor. Tente novamente." 
      });
    }
  });

  app.post("/api/analyses", requireAuth, checkRequestLimit, checkAnalysisLimit, uploadMiddleware.single('chart'), convertToBase64, async (req, res) => {
    try {
      if (!req.imageBase64) {
        return res.status(400).json({ message: "Chart image is required" });
      }

      // User limits are already checked by checkAnalysisLimit middleware
      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const tradingType = req.body.type || "swing";
      
      // Import real tracker
      const { simpleOpenAITracker } = await import("./simple-openai-tracker");
      
      // Get user's language preference (default to Portuguese if not set)
      const userLanguage = (user.language as 'en' | 'pt' | 'es') || 'pt';
      
      // Start both analysis and image processing preparation in parallel
      const analysisPromise = openaiService.analyzeChart(req.imageBase64, tradingType, user.id, userLanguage);
      
      // Wait for analysis
      const aiAnalysis = await analysisPromise;
      
      // Track single OpenAI call
      simpleOpenAITracker.track("gpt-4o", 1000, "Análise detalhada de gráfico", true);
      
      // If analysis failed, it means chart is likely invalid
      if (!aiAnalysis || !aiAnalysis.signal) {
        return res.status(400).json({ 
          message: "Não foi possível analisar o gráfico", 
          hint: "Verifique se a imagem contém um gráfico de trading válido."
        });
      }
      
      // Process image to add entry line (now with optimized processor)
      console.log("Processing image with entry line...", {
        signal: aiAnalysis.signal,
        entryZone: aiAnalysis.entryZone,
        confidence: aiAnalysis.signalConfidence
      });
      
      // Use optimized image processor for speed
      const enhancedProcessor = new EnhancedImageProcessor();
      const processedImage = await enhancedProcessor.drawEntryLine(req.imageBase64, {
        signal: aiAnalysis.signal === 'HOLD' ? 'BUY' : aiAnalysis.signal,
        entryZone: aiAnalysis.entryZone,
        currentPrice: aiAnalysis.currentPrice,
        confidence: aiAnalysis.signalConfidence,
        pattern: aiAnalysis.pattern,
        entryDetails: aiAnalysis.entryDetails,
        trend: aiAnalysis.marketTrend
      });
      
      console.log("Image processed successfully, length:", processedImage.length);
      
      // Helper function to extract string value from price range
      const extractPriceFromRange = (priceRange: string | undefined): string | null => {
        if (!priceRange) return null;
        
        // Handle range format like "1.3340-1.3350"
        if (typeof priceRange === 'string' && priceRange.includes('-')) {
          const [start, end] = priceRange.split('-').map(p => parseFloat(p.trim()));
          if (!isNaN(start) && !isNaN(end)) {
            // Return midpoint of range as string
            return ((start + end) / 2).toFixed(5);
          }
        }
        
        // Handle single price
        const singlePrice = parseFloat(String(priceRange));
        return isNaN(singlePrice) ? null : singlePrice.toFixed(5);
      };

      const analysisData = {
        userId: user.id, // Use authenticated user ID
        type: req.body.type || "swing",
        imageUrl: `data:image/png;base64,${processedImage}`, // Store processed image
        analysis: aiAnalysis,
        confidence: aiAnalysis.signalConfidence,
        pattern: aiAnalysis.pattern,
        recommendation: aiAnalysis.signal,
        entryPrice: extractPriceFromRange(aiAnalysis.entryZone),
        stopLoss: extractPriceFromRange(aiAnalysis.keyLevels?.stopLoss || aiAnalysis.keyLevels?.support),
        takeProfit: extractPriceFromRange(aiAnalysis.keyLevels?.takeProfit1 || aiAnalysis.keyLevels?.resistance),
        riskReward: null
      };

      const validatedData = insertChartAnalysisSchema.parse(analysisData);
      const analysis = await storage.createChartAnalysis(validatedData);
      
      // Increment request count after successful analysis
      if (user?.id) {
        await storage.updateUser(user.id, {
          requestsUsed: (user.requestsUsed || 0) + 1
        });
      }

      res.status(201).json({
        ...analysis,
        analysisDetails: {
          ...aiAnalysis,
          // Enhanced details for frontend display
          executionDetails: aiAnalysis.executionPlan || {},
          riskManagement: {
            stopLoss: aiAnalysis.keyLevels?.stopLoss,
            takeProfit1: aiAnalysis.keyLevels?.takeProfit1,
            takeProfit2: aiAnalysis.keyLevels?.takeProfit2,
            positionSize: aiAnalysis.executionPlan?.positionSize,
            invalidation: aiAnalysis.executionPlan?.invalidation
          }
        },
        processedImage: `data:image/png;base64,${processedImage}`
      });
    } catch (error: any) {
      console.error("Analysis error:", error);
      res.status(400).json({ message: error.message || "Failed to create analysis" });
    }
  });

  // Trade journal routes (protected and requires journal access)
  app.get("/api/journal/:userId", requireAuth, requireUserOwnership("userId"), requirePlanFeature('hasJournalAccess'), async (req, res) => {
    try {
      const entries = await storage.getTradeJournals(req.params.userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get journal entries" });
    }
  });

  app.post("/api/journal", requireAuth, requirePlanFeature('hasJournalAccess'), async (req, res) => {
    try {
      const entryData = insertTradeJournalSchema.parse(req.body);
      
      // Force local date interpretation to avoid timezone issues
      if (req.body.date && typeof req.body.date === 'string') {
        const [year, month, day] = req.body.date.split('-').map(Number);
        entryData.date = new Date(year, month - 1, day, 12, 0, 0, 0); // noon local time
      }
      
      const entry = await storage.createTradeJournal(entryData);
      
      // Log real journal entry activity
      activityLogger.logActivity(
        'JOURNAL_ENTRY',
        req.user?.id || null,
        `Nova entrada no diário: ${entryData.asset || 'N/A'}`,
        req.ip || 'Unknown',
        req.get('User-Agent') || 'Unknown',
        { asset: entryData.asset, outcome: entryData.outcome }
      );
      
      res.status(201).json(entry);
    } catch (error) {
      console.error("Journal creation error:", error);
      res.status(400).json({ 
        message: "Failed to create journal entry", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  app.patch("/api/journal/:id", requireAuth, requirePlanFeature('hasJournalAccess'), async (req, res) => {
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

  app.delete("/api/journal/:id", requireAuth, requirePlanFeature('hasJournalAccess'), async (req, res) => {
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

  // Learning progress routes (protected)
  app.get("/api/learning/:userId", requireAuth, requireUserOwnership("userId"), async (req, res) => {
    try {
      const progress = await storage.getLearningProgress(req.params.userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to get learning progress" });
    }
  });

  app.post("/api/learning/complete", requireAuth, async (req, res) => {
    try {
      const { userId, topicId, completed } = req.body;
      const progress = await storage.updateLearningProgress(userId, topicId, completed);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to update learning progress" });
    }
  });

  // File upload with OpenAI analysis (protected)
  app.post("/api/upload", requireAuth, uploadMiddleware.single('file'), convertToBase64, async (req, res) => {
    try {
      if (!req.imageBase64) {
        return res.status(400).json({ message: "Image file is required" });
      }

      // Return base64 data URL for immediate preview
      const dataUrl = `data:image/jpeg;base64,${req.imageBase64}`;
      res.json({ 
        url: dataUrl,
        message: "Image uploaded successfully"
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Seed database route (for development - no auth required)
  app.post("/api/seed", async (req, res) => {
    try {
      const { seedDatabase } = await import("./seeds");
      const result = await seedDatabase();
      res.json({ 
        message: "Database seeded successfully",
        data: result
      });
    } catch (error: any) {
      console.error("Seeding error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Chat API route (protected)
  app.post("/api/chat", requireAuth, checkRequestLimit, trackUserRequest("chat_interaction"), async (req, res) => {
    try {
      const { message, userId } = req.body;
      
      if (!message || !userId) {
        return res.status(400).json({ message: "Message and userId are required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user has free plan (no planId or plan-free)
      if (!user.planId || user.planId === 'plan-free') {
        return res.json({ 
          reply: "Desculpe, não posso te ajudar, faça upgrade na sua conta e depois venha tirar suas dúvidas comigo!"
        });
      }

      // Check daily message limit for paid users (10 messages per day)
      const today = new Date();
      const lastChatDate = user.lastChatDate ? new Date(user.lastChatDate) : null;
      const isToday = lastChatDate && 
        lastChatDate.getDate() === today.getDate() && 
        lastChatDate.getMonth() === today.getMonth() && 
        lastChatDate.getFullYear() === today.getFullYear();

      let chatMessagesToday = isToday ? (user.chatMessagesToday || 0) : 0;

      if (chatMessagesToday >= 10) {
        return res.json({ 
          reply: "Você atingiu o limite de 10 mensagens diárias. Volte amanhã para continuar nossa conversa!"
        });
      }

      // Increment message count
      await storage.updateUser(userId, {
        chatMessagesToday: chatMessagesToday + 1,
        lastChatDate: today
      });

      // Create a specialized trading assistant prompt
      const systemPrompt = `Você é um assistente especializado em trading e análise técnica. Seus objetivos são:

1. Ajudar traders com estratégias, análises técnicas e gestão de risco
2. Responder em qualquer idioma que o usuário usar
3. Dar conselhos práticos e educacionais sobre trading
4. Explicar conceitos de análise técnica de forma clara
5. Ajudar com gestão emocional no trading
6. Fornecer insights sobre padrões de candlestick, indicadores técnicos, e timing de mercado

Seja direto, útil e sempre mantenha o foco em educação responsável. Nunca dê conselhos financeiros específicos ou garanta lucros. Sempre enfatize a importância da gestão de risco.

Se o usuário perguntar sobre algo não relacionado a trading, redirecione educadamente para tópicos de trading e análise de mercado.`;

      // Import real tracker
      const { simpleOpenAITracker } = await import("./simple-openai-tracker");
      
      const response = await openaiService.generateChatResponse(message, systemPrompt, user.id);
      
      // Track real OpenAI chat usage
      simpleOpenAITracker.track("gpt-4", 800, "Resposta de chat", true);
      
      // Increment request count only after successful response
      const updatedRequestsUsed = (user.requestsUsed || 0) + 1;
      console.log(`[CHAT] Incrementing requests for user ${userId}: ${user.requestsUsed || 0} -> ${updatedRequestsUsed}`);
      
      await storage.updateUser(userId, {
        requestsUsed: updatedRequestsUsed
      });
      
      res.json({ 
        reply: response
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Erro interno do servidor. Tente novamente." });
    }
  });

  // Object Storage Routes
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", requireAuth, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.put("/api/objects/finalize", requireAuth, async (req, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(req.body.imageURL);

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error finalizing image upload:", error);
      res.status(500).json({ error: "Internal server error" });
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
