import { 
  type User, 
  type InsertUser, 
  type ChartAnalysis, 
  type InsertChartAnalysis,
  type TradeJournal,
  type InsertTradeJournal,
  type LearningProgress,
  type InsertLearningProgress,
  type Plan,
  type PendingPurchase,
  type InsertPendingPurchase
} from "@shared/schema";
import { randomUUID } from "crypto";
import { PostgresStorage } from "./postgres-storage";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;

  // Chart analyses
  getChartAnalyses(userId: string): Promise<ChartAnalysis[]>;
  getChartAnalysis(id: string): Promise<ChartAnalysis | undefined>;
  createChartAnalysis(analysis: InsertChartAnalysis): Promise<ChartAnalysis>;

  // Trade journal
  getTradeJournals(userId: string): Promise<TradeJournal[]>;
  getTradeJournal(id: string): Promise<TradeJournal | undefined>;
  createTradeJournal(entry: InsertTradeJournal): Promise<TradeJournal>;
  updateTradeJournal(id: string, updates: Partial<InsertTradeJournal>): Promise<TradeJournal | undefined>;
  deleteTradeJournal(id: string): Promise<boolean>;

  // Learning progress
  getLearningProgress(userId: string): Promise<LearningProgress[]>;
  updateLearningProgress(userId: string, topicId: string, completed: boolean): Promise<LearningProgress>;

  // Plans
  getPlan(id: string | null): Promise<Plan | undefined>;
  
  // Pending purchases (Kirvano webhook data before user registration)
  createPendingPurchase(purchase: InsertPendingPurchase): Promise<PendingPurchase>;
  getPendingPurchaseByEmail(email: string): Promise<PendingPurchase | undefined>;
  markPendingPurchaseAsProcessed(id: string, userId: string): Promise<void>;
  getAllPendingPurchases(): Promise<PendingPurchase[]>;
  
  // Analysis count for limits
  getAnalysisCount(userId: string, cycleStart: Date): Promise<number>;
  
  // Subscription management
  getUsersWithExpiredPlans(now: Date): Promise<User[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private chartAnalyses: Map<string, ChartAnalysis> = new Map();
  private tradeJournals: Map<string, TradeJournal> = new Map();
  private learningProgress: Map<string, LearningProgress> = new Map();
  private plans: Map<string, Plan> = new Map();

  constructor() {
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample plans with proper limits
    const freePlan: Plan = {
      id: "plan-free",
      name: "Gratuito",
      price: "0.00",
      features: ["5 análises de gráfico por mês"],
      analysisLimit: 5,
      requestLimit: 5, // Only 5 requests total
      cycleType: "mensal",
      cycleDays: 30,
      hasJournalAccess: false,
      hasSignalsAccess: false,
      hasEducationalAccess: false,
      hasAIAccess: true, // Free plan can do analyses (limited quantity)
      hasChatAccess: false,
      hasAdvancedReports: false,
      hasPrioritySupport: false,
      hasVipSupport: false,
      hasBetaAccess: false,
      isActive: true,
      createdAt: new Date(),
    };
    
    const monthlyPlan: Plan = {
      id: "plan-monthly",
      name: "Mensal",
      price: "97.80",
      features: ["3.000 requisições por mês", "Análise IA de gráficos", "Chat integrado com GPT", "Suporte básico"],
      analysisLimit: null, // unlimited
      requestLimit: 3000,
      cycleType: "mensal",
      cycleDays: 30,
      hasJournalAccess: true,
      hasSignalsAccess: true,
      hasEducationalAccess: true,
      hasAIAccess: true,
      hasChatAccess: true,
      hasAdvancedReports: false,
      hasPrioritySupport: false,
      hasVipSupport: false,
      hasBetaAccess: false,
      isActive: true,
      createdAt: new Date(),
    };
    
    const semesterPlan: Plan = {
      id: "plan-semester",
      name: "Semestral", 
      price: "497.00",
      features: ["15.000 requisições por semestre", "Análise IA de gráficos", "Chat integrado com GPT", "Suporte prioritário", "Relatórios avançados"],
      analysisLimit: null, // unlimited
      requestLimit: 15000,
      cycleType: "semestral",
      cycleDays: 180,
      hasJournalAccess: true,
      hasSignalsAccess: true,
      hasEducationalAccess: true,
      hasAIAccess: true,
      hasChatAccess: true,
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasVipSupport: false,
      hasBetaAccess: false,
      isActive: true,
      createdAt: new Date(),
    };
    
    const annualPlan: Plan = {
      id: "plan-annual",
      name: "Anual",
      price: "897.00", 
      features: ["40.000 requisições por ano", "Análise IA de gráficos", "Chat integrado com GPT", "Suporte VIP", "Relatórios avançados", "Acesso a recursos beta"],
      analysisLimit: null, // unlimited
      requestLimit: 40000,
      cycleType: "anual",
      cycleDays: 365,
      hasJournalAccess: true,
      hasSignalsAccess: true,
      hasEducationalAccess: true,
      hasAIAccess: true,
      hasChatAccess: true,
      hasAdvancedReports: true,
      hasPrioritySupport: false,
      hasVipSupport: true,
      hasBetaAccess: true,
      isActive: true,
      createdAt: new Date(),
    };
    this.plans.set(freePlan.id, freePlan);
    this.plans.set(monthlyPlan.id, monthlyPlan);
    this.plans.set(semesterPlan.id, semesterPlan);
    this.plans.set(annualPlan.id, annualPlan);

    // Create admin user
    const adminUser: User = {
      id: "admin-user-id-123",
      email: "admin@teste.com",
      name: "Administrator",
      phone: "+5511999999999",
      passwordHash: "$2b$12$IherGPsFT1UmXcU7wyIyxuPC8SQ6VJ7cwB6t/KIdCGPw6EIRMr2bi", // admin123 hashed
      role: "ADMIN",
      planId: null,
      language: "pt",
      timezone: "UTC-3",
      currency: "BRL",
      defaultRisk: "1.25",
      defaultBalance: "10000",
      tradingStyle: "swing",
      isActive: true,
      requestsUsed: 0,
      cycleStartDate: new Date(),
      planStartDate: new Date(),
      planExpiresAt: null,
      chatMessagesToday: 0,
      lastChatDate: null,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Create regular user - start fresh
    const currentUser: User = {
      id: "fd7a181a-6a3a-4315-8e7b-8b0ab2d8e079",
      email: "user@example.com",
      name: "NextGreen User",
      phone: "+5511999999999",
      passwordHash: "$2b$12$U/zX9rOB2usWo/aQJyNn6Oq/Upy23TVgbF0aSaUeayQCeDsqKROi2", // password123 hashed
      role: "USER",
      planId: "plan-monthly", // Give him access to monthly plan for journal access
      language: "pt",
      timezone: "UTC-3",
      currency: "BRL",
      defaultRisk: "1.25",
      defaultBalance: "10000",
      tradingStyle: "swing",
      isActive: true,
      requestsUsed: 0,
      cycleStartDate: new Date(),
      planStartDate: new Date(),
      planExpiresAt: null,
      chatMessagesToday: 0,
      lastChatDate: null,
      createdAt: new Date(),
    };
    this.users.set(currentUser.id, currentUser);

    // Sample trade journal entries
    const sampleTrades: TradeJournal[] = [
      {
        id: "trade-1",
        userId: currentUser.id,
        date: new Date("2024-03-15"),
        asset: "BTC/USD",
        investmentAmount: "125",
        payout: "1.85",
        result: "231.25",
        outcome: "win",
        imageUrl: null,
        notes: "Perfect breakout with volume confirmation",
        createdAt: new Date("2024-03-15"),
      },
      {
        id: "trade-2",
        userId: currentUser.id,
        date: new Date("2024-03-14"),
        asset: "ETH/USD",
        investmentAmount: "50",
        payout: null,
        result: "-50",
        outcome: "loss",
        imageUrl: null,
        notes: "False breakout, stopped out",
        createdAt: new Date("2024-03-14"),
      },
    ];

    sampleTrades.forEach(trade => this.tradeJournals.set(trade.id, trade));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      id,
      role: insertUser.role || "USER",
      planId: insertUser.planId || null,
      language: insertUser.language || "en",
      timezone: insertUser.timezone || "UTC-5", 
      currency: insertUser.currency || "USD",
      defaultRisk: insertUser.defaultRisk || "1.25",
      defaultBalance: insertUser.defaultBalance || "10000",
      tradingStyle: insertUser.tradingStyle || "swing",
      isActive: insertUser.isActive ?? true,
      phone: insertUser.phone || null,
      requestsUsed: insertUser.requestsUsed || 0,
      cycleStartDate: insertUser.cycleStartDate || new Date(),
      planStartDate: insertUser.planStartDate || new Date(),
      planExpiresAt: insertUser.planExpiresAt || null,
      chatMessagesToday: insertUser.chatMessagesToday || 0,
      lastChatDate: insertUser.lastChatDate || null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    // Check if user exists
    if (!this.users.has(id)) {
      return false;
    }
    
    // Delete user's related data
    // Delete chart analyses
    for (const [analysisId, analysis] of this.chartAnalyses.entries()) {
      if (analysis.userId === id) {
        this.chartAnalyses.delete(analysisId);
      }
    }
    
    // Delete trade journals
    for (const [journalId, journal] of this.tradeJournals.entries()) {
      if (journal.userId === id) {
        this.tradeJournals.delete(journalId);
      }
    }
    
    // Delete learning progress
    for (const [progressId, progress] of this.learningProgress.entries()) {
      if (progress.userId === id) {
        this.learningProgress.delete(progressId);
      }
    }
    
    // Finally delete the user
    return this.users.delete(id);
  }

  // Plan methods
  async getPlan(id: string | null): Promise<Plan | undefined> {
    if (!id) return undefined;
    return this.plans.get(id);
  }

  async getAnalysisCount(userId: string, cycleStart: Date): Promise<number> {
    const userAnalyses = Array.from(this.chartAnalyses.values())
      .filter(analysis => {
        const analysisDate = analysis.createdAt ? new Date(analysis.createdAt) : new Date();
        const isUserMatch = analysis.userId === userId;
        const isAfterCycleStart = analysisDate >= cycleStart;
        
        console.log(`Analysis check: userId=${analysis.userId}, userMatch=${isUserMatch}, date=${analysisDate.toISOString()}, cycleStart=${cycleStart.toISOString()}, afterCycle=${isAfterCycleStart}`);
        
        return isUserMatch && isAfterCycleStart;
      });
    
    console.log(`Total analyses found for user ${userId}: ${userAnalyses.length}`);
    return userAnalyses.length;
  }

  // Get users with expired plans
  async getUsersWithExpiredPlans(now: Date): Promise<User[]> {
    const expiredUsers = Array.from(this.users.values())
      .filter(user => {
        // Only users with active plans can expire
        if (!user.planId || !user.planExpiresAt) return false;
        
        // Check if plan has expired
        const expirationDate = new Date(user.planExpiresAt);
        return expirationDate <= now;
      });
    
    return expiredUsers;
  }

  // Chart analysis methods
  async getChartAnalyses(userId: string): Promise<ChartAnalysis[]> {
    return Array.from(this.chartAnalyses.values())
      .filter(analysis => analysis.userId === userId)
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() || 0;
        const bTime = b.createdAt?.getTime() || 0;
        return bTime - aTime;
      });
  }

  async getChartAnalysis(id: string): Promise<ChartAnalysis | undefined> {
    return this.chartAnalyses.get(id);
  }

  async createChartAnalysis(insertAnalysis: InsertChartAnalysis): Promise<ChartAnalysis> {
    const id = randomUUID();
    const analysis: ChartAnalysis = {
      ...insertAnalysis,
      id,
      imageUrl: insertAnalysis.imageUrl || null,
      analysis: insertAnalysis.analysis || null,
      confidence: insertAnalysis.confidence || null,
      pattern: insertAnalysis.pattern || null,
      recommendation: insertAnalysis.recommendation || null,
      entryPrice: insertAnalysis.entryPrice || null,
      stopLoss: insertAnalysis.stopLoss || null,
      takeProfit: insertAnalysis.takeProfit || null,
      riskReward: insertAnalysis.riskReward || null,
      createdAt: new Date(),
    };
    this.chartAnalyses.set(id, analysis);
    return analysis;
  }

  // User statistics methods
  async getUserStatistics(userId: string): Promise<{
    totalAnalyses: number;
    swingAnalyses: number;
    scalpAnalyses: number;
    winRate: number;
    profitFactor: number;
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    avgConfidence: number;
    monthlyAnalyses: number;
  }> {
    // Get chart analyses
    const analyses = await this.getChartAnalyses(userId);
    const swingAnalyses = analyses.filter(a => a.type === 'swing').length;
    const scalpAnalyses = analyses.filter(a => a.type === 'scalp').length;
    
    // Get trade journal entries
    const trades = await this.getTradeJournals(userId);
    const winningTrades = trades.filter(t => t.outcome === 'win').length;
    const losingTrades = trades.filter(t => t.outcome === 'loss').length;
    const totalTrades = trades.length;
    
    // Calculate win rate
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
    
    // Calculate total profitability (sum of all trade results: profits - losses)
    const totalProfitability = trades.reduce((sum, t) => sum + (Number(t.result) || 0), 0);
    
    // Calculate average confidence
    const analysesWithConfidence = analyses.filter(a => a.confidence !== null);
    const avgConfidence = analysesWithConfidence.length > 0 
      ? analysesWithConfidence.reduce((sum, a) => sum + (a.confidence || 0), 0) / analysesWithConfidence.length
      : 0;
    
    // Get monthly analyses
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    const monthlyAnalyses = analyses.filter(a => 
      a.createdAt && new Date(a.createdAt) >= thisMonth
    ).length;

    return {
      totalAnalyses: analyses.length,
      swingAnalyses,
      scalpAnalyses,
      winRate: Math.round(winRate),
      profitFactor: Math.round(totalProfitability * 100) / 100,
      totalTrades,
      winningTrades,
      losingTrades,
      avgConfidence: Math.round(avgConfidence),
      monthlyAnalyses
    };
  }

  // Trade journal methods
  async getTradeJournals(userId: string): Promise<TradeJournal[]> {
    return Array.from(this.tradeJournals.values())
      .filter(journal => journal.userId === userId)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getTradeJournal(id: string): Promise<TradeJournal | undefined> {
    return this.tradeJournals.get(id);
  }

  async createTradeJournal(insertEntry: InsertTradeJournal): Promise<TradeJournal> {
    const id = randomUUID();
    
    // Calculate result based on outcome and investment
    let result: string;
    if (insertEntry.outcome === 'win' && insertEntry.payout) {
      result = (insertEntry.investmentAmount * insertEntry.payout).toString();
    } else {
      result = (-insertEntry.investmentAmount).toString();
    }
    
    const entry: TradeJournal = {
      ...insertEntry,
      id,
      date: insertEntry.date,
      asset: insertEntry.asset,
      investmentAmount: insertEntry.investmentAmount.toString(),
      payout: insertEntry.payout?.toString() || null,
      outcome: insertEntry.outcome,
      result,
      imageUrl: insertEntry.imageUrl || null,
      notes: insertEntry.notes || null,
      createdAt: new Date(),
    };
    this.tradeJournals.set(id, entry);
    return entry;
  }

  async updateTradeJournal(id: string, updates: Partial<InsertTradeJournal>): Promise<TradeJournal | undefined> {
    const entry = this.tradeJournals.get(id);
    if (!entry) return undefined;
    
    // Calculate new result if investment amount, payout, or outcome changed
    let newResult = entry.result;
    const investmentAmount = updates.investmentAmount ?? Number(entry.investmentAmount);
    const payout = updates.payout ?? (entry.payout ? Number(entry.payout) : null);
    const outcome = updates.outcome ?? entry.outcome;
    
    if (outcome === 'win' && payout) {
      newResult = (investmentAmount * payout).toString();
    } else {
      newResult = (-investmentAmount).toString();
    }
    
    const updatedEntry: TradeJournal = { 
      ...entry, 
      ...updates,
      investmentAmount: investmentAmount.toString(),
      payout: payout?.toString() || null,
      result: newResult
    };
    this.tradeJournals.set(id, updatedEntry);
    return updatedEntry;
  }

  async deleteTradeJournal(id: string): Promise<boolean> {
    return this.tradeJournals.delete(id);
  }

  // Learning progress methods
  async getLearningProgress(userId: string): Promise<LearningProgress[]> {
    return Array.from(this.learningProgress.values())
      .filter(progress => progress.userId === userId);
  }

  async updateLearningProgress(userId: string, topicId: string, completed: boolean): Promise<LearningProgress> {
    const existingKey = `${userId}-${topicId}`;
    const existing = Array.from(this.learningProgress.values())
      .find(p => p.userId === userId && p.topicId === topicId);

    if (existing) {
      existing.completed = completed;
      existing.completedAt = completed ? new Date() : null;
      this.learningProgress.set(existing.id, existing);
      return existing;
    }

    const id = randomUUID();
    const progress: LearningProgress = {
      id,
      userId,
      topicId,
      topicTitle: topicId, // Will be updated with actual title
      completed,
      completedAt: completed ? new Date() : null,
      createdAt: new Date(),
    };
    this.learningProgress.set(id, progress);
    return progress;
  }

  // Pending purchase methods (for MemStorage - not used in production)
  private pendingPurchases: Map<string, PendingPurchase> = new Map();

  async createPendingPurchase(purchase: InsertPendingPurchase): Promise<PendingPurchase> {
    const id = randomUUID();
    const pendingPurchase: PendingPurchase = {
      ...purchase,
      id,
      customerDocument: purchase.customerDocument || null,
      customerPhone: purchase.customerPhone || null,
      chargeFrequency: purchase.chargeFrequency || null,
      nextChargeDate: purchase.nextChargeDate || null,
      webhookData: purchase.webhookData || null,
      isProcessed: false,
      processedAt: null,
      processedUserId: null,
      createdAt: new Date(),
    };
    this.pendingPurchases.set(id, pendingPurchase);
    return pendingPurchase;
  }

  async getPendingPurchaseByEmail(email: string): Promise<PendingPurchase | undefined> {
    return Array.from(this.pendingPurchases.values())
      .find(purchase => purchase.customerEmail === email && !purchase.isProcessed);
  }

  async markPendingPurchaseAsProcessed(id: string, userId: string): Promise<void> {
    const purchase = this.pendingPurchases.get(id);
    if (purchase) {
      purchase.isProcessed = true;
      purchase.processedAt = new Date();
      purchase.processedUserId = userId;
      this.pendingPurchases.set(id, purchase);
    }
  }

  async getAllPendingPurchases(): Promise<PendingPurchase[]> {
    return Array.from(this.pendingPurchases.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }
}

// Use PostgreSQL if DATABASE_URL is available, otherwise fallback to MemStorage
const databaseUrl = process.env.DATABASE_URL;
console.log('[STORAGE] DATABASE_URL available:', !!databaseUrl);

export const storage = databaseUrl 
  ? new PostgresStorage(databaseUrl)
  : new MemStorage();

console.log('[STORAGE] Using storage type:', storage instanceof PostgresStorage ? 'PostgreSQL' : 'MemStorage');

// Initialize PostgreSQL database if using it
if (databaseUrl && storage instanceof PostgresStorage) {
  console.log('[STORAGE] Initializing PostgreSQL database...');
  (storage as PostgresStorage).initialize()
    .then(() => console.log('[STORAGE] PostgreSQL initialized successfully'))
    .catch(error => console.error('[STORAGE] PostgreSQL initialization failed:', error));
}
