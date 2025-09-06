import { 
  type User, 
  type InsertUser, 
  type ChartAnalysis, 
  type InsertChartAnalysis,
  type TradeJournal,
  type InsertTradeJournal,
  type LearningProgress,
  type InsertLearningProgress,
  type Plan
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from './db';
import { users, chartAnalyses, tradeJournal, learningProgress, plans } from '@shared/schema';
import { eq, and, gte } from 'drizzle-orm';

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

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
  
  // Analysis count for limits
  getAnalysisCount(userId: string, cycleStart: Date): Promise<number>;
  
  // User statistics
  getUserStatistics(userId: string): Promise<{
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
  }>;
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

    // Reset all users to free plan - start fresh
    const currentUser: User = {
      id: "fd7a181a-6a3a-4315-8e7b-8b0ab2d8e079",
      email: "user@example.com",
      name: "NextGreen User",
      phone: "+5511999999999",
      passwordHash: "password123",
      role: "USER",
      planId: null, // Reset to no plan (free tier)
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
        type: "swing",
        setup: "Cup & Handle",
        risk: "125",
        result: "250",
        outcome: "win",
        notes: "Perfect breakout with volume confirmation",
        createdAt: new Date("2024-03-15"),
      },
      {
        id: "trade-2",
        userId: currentUser.id,
        date: new Date("2024-03-14"),
        asset: "ETH/USD",
        type: "scalp",
        setup: "Support bounce",
        risk: "50",
        result: "-50",
        outcome: "loss",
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

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      id,
      phone: insertUser.phone || null,
      role: insertUser.role || "USER",
      planId: insertUser.planId || null,
      language: insertUser.language || "en",
      timezone: insertUser.timezone || "UTC-5", 
      currency: insertUser.currency || "USD",
      defaultRisk: insertUser.defaultRisk || "1.25",
      defaultBalance: insertUser.defaultBalance || "10000",
      tradingStyle: insertUser.tradingStyle || "swing",
      isActive: insertUser.isActive ?? true,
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
    
    // Calculate profit factor
    const totalWins = trades.filter(t => t.outcome === 'win').reduce((sum, t) => sum + (Number(t.result) || 0), 0);
    const totalLosses = Math.abs(trades.filter(t => t.outcome === 'loss').reduce((sum, t) => sum + (Number(t.result) || 0), 0));
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? totalWins : 0;
    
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
      profitFactor: Math.round(profitFactor * 100) / 100,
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
    const entry: TradeJournal = {
      ...insertEntry,
      id,
      result: insertEntry.result || null,
      notes: insertEntry.notes || null,
      outcome: insertEntry.outcome || null,
      createdAt: new Date(),
    };
    this.tradeJournals.set(id, entry);
    return entry;
  }

  async updateTradeJournal(id: string, updates: Partial<InsertTradeJournal>): Promise<TradeJournal | undefined> {
    const entry = this.tradeJournals.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { ...entry, ...updates };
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
}

export class DatabaseStorage implements IStorage {
  // User management
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [updatedUser] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updatedUser;
  }

  // Chart analyses
  async getChartAnalyses(userId: string): Promise<ChartAnalysis[]> {
    return await db.select().from(chartAnalyses).where(eq(chartAnalyses.userId, userId));
  }

  async getChartAnalysis(id: string): Promise<ChartAnalysis | undefined> {
    const [analysis] = await db.select().from(chartAnalyses).where(eq(chartAnalyses.id, id));
    return analysis;
  }

  async createChartAnalysis(analysis: InsertChartAnalysis): Promise<ChartAnalysis> {
    const [newAnalysis] = await db.insert(chartAnalyses).values(analysis).returning();
    return newAnalysis;
  }

  // Trade journal
  async getTradeJournals(userId: string): Promise<TradeJournal[]> {
    return await db.select().from(tradeJournal).where(eq(tradeJournal.userId, userId));
  }

  async getTradeJournal(id: string): Promise<TradeJournal | undefined> {
    const [journal] = await db.select().from(tradeJournal).where(eq(tradeJournal.id, id));
    return journal;
  }

  async createTradeJournal(entry: InsertTradeJournal): Promise<TradeJournal> {
    const [newJournal] = await db.insert(tradeJournal).values(entry).returning();
    return newJournal;
  }

  async updateTradeJournal(id: string, updates: Partial<InsertTradeJournal>): Promise<TradeJournal | undefined> {
    const [updatedJournal] = await db.update(tradeJournal).set(updates).where(eq(tradeJournal.id, id)).returning();
    return updatedJournal;
  }

  async deleteTradeJournal(id: string): Promise<boolean> {
    const result = await db.delete(tradeJournal).where(eq(tradeJournal.id, id));
    return result.rowCount > 0;
  }

  // Learning progress
  async getLearningProgress(userId: string): Promise<LearningProgress[]> {
    return await db.select().from(learningProgress).where(eq(learningProgress.userId, userId));
  }

  async updateLearningProgress(userId: string, topicId: string, completed: boolean): Promise<LearningProgress> {
    const [existing] = await db.select().from(learningProgress)
      .where(and(eq(learningProgress.userId, userId), eq(learningProgress.topicId, topicId)));

    if (existing) {
      const [updated] = await db.update(learningProgress)
        .set({ 
          completed, 
          completedAt: completed ? new Date() : null 
        })
        .where(eq(learningProgress.id, existing.id))
        .returning();
      return updated;
    }

    const newProgress = {
      userId,
      topicId,
      topicTitle: topicId,
      completed,
      completedAt: completed ? new Date() : null,
    };
    
    const [created] = await db.insert(learningProgress).values(newProgress).returning();
    return created;
  }

  // Plans
  async getPlan(id: string | null): Promise<Plan | undefined> {
    if (!id) return undefined;
    const [plan] = await db.select().from(plans).where(eq(plans.id, id));
    return plan;
  }
  
  // Analysis count for limits
  async getAnalysisCount(userId: string, cycleStart: Date): Promise<number> {
    const analyses = await db.select().from(chartAnalyses)
      .where(and(
        eq(chartAnalyses.userId, userId),
        gte(chartAnalyses.createdAt, cycleStart)
      ));
    return analyses.length;
  }

  // User statistics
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
    
    // Calculate profit factor
    const totalWins = trades.filter(t => t.outcome === 'win').reduce((sum, t) => sum + (Number(t.result) || 0), 0);
    const totalLosses = Math.abs(trades.filter(t => t.outcome === 'loss').reduce((sum, t) => sum + (Number(t.result) || 0), 0));
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? totalWins : 0;
    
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
      profitFactor: Math.round(profitFactor * 100) / 100,
      totalTrades,
      winningTrades,
      losingTrades,
      avgConfidence: Math.round(avgConfidence),
      monthlyAnalyses,
    };
  }
}

export const storage = new MemStorage();
