import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, and, desc, isNotNull, lte } from 'drizzle-orm';
import * as schema from '@shared/schema';
import type { 
  User, 
  InsertUser, 
  ChartAnalysis, 
  InsertChartAnalysis,
  TradeJournal,
  InsertTradeJournal,
  LearningProgress,
  InsertLearningProgress,
  Plan,
  PendingPurchase,
  InsertPendingPurchase
} from '@shared/schema';
import type { IStorage } from './storage';

const { users, plans, chartAnalyses, tradeJournal, learningProgress, pendingPurchases } = schema;

export class PostgresStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor(databaseUrl: string) {
    const sql = neon(databaseUrl);
    this.db = drizzle(sql, { schema });
  }

  // Initialize database tables if they don't exist
  async initialize() {
    try {
      // Create tables using raw SQL as Drizzle Kit isn't working
      const sql = neon(process.env.DATABASE_URL!);
      
      // Create enums first (skip if already exists)
      try {
        await sql`CREATE TYPE user_role AS ENUM ('USER', 'ADMIN')`;
      } catch (error: any) {
        if (error.code !== '42710') { // Skip "already exists" error
          throw error;
        }
      }

      // Create plans table
      await sql`
        CREATE TABLE IF NOT EXISTS plans (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          price DECIMAL(10,2) NOT NULL,
          features JSONB,
          analysis_limit INTEGER,
          request_limit INTEGER NOT NULL DEFAULT 3000,
          cycle_type TEXT NOT NULL DEFAULT 'mensal',
          cycle_days INTEGER NOT NULL DEFAULT 30,
          has_journal_access BOOLEAN DEFAULT false,
          has_signals_access BOOLEAN DEFAULT false,
          has_educational_access BOOLEAN DEFAULT false,
          has_ai_access BOOLEAN DEFAULT false,
          has_chat_access BOOLEAN DEFAULT false,
          has_advanced_reports BOOLEAN DEFAULT false,
          has_priority_support BOOLEAN DEFAULT false,
          has_vip_support BOOLEAN DEFAULT false,
          has_beta_access BOOLEAN DEFAULT false,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT now()
        )
      `;

      // Create users table
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          email TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          phone TEXT,
          password_hash TEXT NOT NULL,
          role user_role DEFAULT 'USER' NOT NULL,
          plan_id VARCHAR REFERENCES plans(id),
          language TEXT DEFAULT 'pt',
          timezone TEXT DEFAULT 'UTC-3',
          currency TEXT DEFAULT 'BRL',
          default_risk DECIMAL(5,2) DEFAULT 1.25,
          default_balance DECIMAL(12,2) DEFAULT 10000,
          trading_style TEXT DEFAULT 'swing',
          is_active BOOLEAN DEFAULT true,
          requests_used INTEGER DEFAULT 0,
          cycle_start_date TIMESTAMP DEFAULT now(),
          plan_start_date TIMESTAMP DEFAULT now(),
          plan_expires_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT now()
        )
      `;

      // Create chart_analyses table
      await sql`
        CREATE TABLE IF NOT EXISTS chart_analyses (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR REFERENCES users(id) NOT NULL,
          type TEXT NOT NULL,
          image_url TEXT,
          analysis JSONB,
          confidence INTEGER,
          pattern TEXT,
          recommendation TEXT,
          entry_price DECIMAL(12,2),
          stop_loss DECIMAL(12,2),
          take_profit DECIMAL(12,2),
          risk_reward DECIMAL(5,2),
          created_at TIMESTAMP DEFAULT now()
        )
      `;

      // Create trade_journal table with correct schema
      await sql`
        CREATE TABLE IF NOT EXISTS trade_journal (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR REFERENCES users(id) NOT NULL,
          date TIMESTAMP NOT NULL,
          asset TEXT NOT NULL,
          investment_amount DECIMAL(12,2) NOT NULL,
          payout DECIMAL(5,4),
          outcome TEXT NOT NULL,
          result DECIMAL(12,2),
          image_url TEXT,
          notes TEXT,
          created_at TIMESTAMP DEFAULT now()
        )
      `;
      
      // Update existing trade_journal table structure if needed
      try {
        await sql`ALTER TABLE trade_journal ADD COLUMN IF NOT EXISTS investment_amount DECIMAL(12,2)`;
        await sql`ALTER TABLE trade_journal ADD COLUMN IF NOT EXISTS payout DECIMAL(5,4)`;
        await sql`ALTER TABLE trade_journal ADD COLUMN IF NOT EXISTS image_url TEXT`;
        await sql`ALTER TABLE trade_journal DROP COLUMN IF EXISTS type`;
        await sql`ALTER TABLE trade_journal DROP COLUMN IF EXISTS setup`;
        await sql`ALTER TABLE trade_journal DROP COLUMN IF EXISTS risk`;
      } catch (error) {
        console.log('Trade journal table updates completed (some columns may not have existed)');
      }

      // Create learning_progress table
      await sql`
        CREATE TABLE IF NOT EXISTS learning_progress (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR REFERENCES users(id) NOT NULL,
          topic_id TEXT NOT NULL,
          topic_title TEXT NOT NULL,
          completed BOOLEAN DEFAULT false,
          completed_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT now()
        )
      `;

      // Add missing columns to users table if they don't exist
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMP`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS chat_messages_today INTEGER DEFAULT 0`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_chat_date TIMESTAMP`;
      
      // Create additional tables that may be missing
      await sql`
        CREATE TABLE IF NOT EXISTS pending_purchases (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          customer_email TEXT NOT NULL UNIQUE,
          customer_name TEXT NOT NULL,
          customer_document TEXT,
          customer_phone TEXT,
          sale_id TEXT NOT NULL,
          checkout_id TEXT NOT NULL,
          total_price TEXT NOT NULL,
          payment_method TEXT NOT NULL,
          plan_type TEXT NOT NULL,
          purchase_type TEXT NOT NULL,
          charge_frequency TEXT,
          next_charge_date TIMESTAMP,
          webhook_data JSONB,
          is_processed BOOLEAN DEFAULT false,
          processed_at TIMESTAMP,
          processed_user_id VARCHAR REFERENCES users(id),
          created_at TIMESTAMP DEFAULT now()
        )
      `;
      
      await sql`
        CREATE TABLE IF NOT EXISTS sessions (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR REFERENCES users(id) NOT NULL,
          token TEXT NOT NULL UNIQUE,
          expires_at TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT now()
        )
      `;
      
      await sql`
        CREATE TABLE IF NOT EXISTS openai_usage (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR REFERENCES users(id),
          request_type TEXT NOT NULL,
          model TEXT NOT NULL,
          tokens_used INTEGER DEFAULT 0,
          cost DECIMAL(10,6),
          response_time INTEGER,
          status TEXT NOT NULL DEFAULT 'success',
          error_message TEXT,
          created_at TIMESTAMP DEFAULT now()
        )
      `;

      await this.initializeDefaultData();
    } catch (error) {
      console.error('Error initializing database:', error);
    }
  }

  // Initialize default plans and admin user
  async initializeDefaultData() {
    const sql = neon(process.env.DATABASE_URL!);

    // Insert default plans (if they don't exist)
    await sql`
      INSERT INTO plans (id, name, price, features, analysis_limit, request_limit, has_ai_access, has_journal_access, has_educational_access, has_chat_access, cycle_type, cycle_days)
      VALUES 
        ('plan-free', 'Gratuito', 0.00, '["5 análises de gráfico por mês"]', 5, 5, true, false, false, false, 'mensal', 30),
        ('plan-monthly', 'Mensal', 97.80, '["3.000 requisições por mês", "Análise IA de gráficos", "Chat integrado com GPT", "Diário de Trading", "Suporte básico"]', NULL, 3000, true, true, true, true, 'mensal', 30),
        ('plan-semester', 'Semestral', 497.00, '["15.000 requisições por semestre", "Análise IA de gráficos", "Chat integrado com GPT", "Diário de Trading", "Conteúdo educativo", "Suporte prioritário"]', NULL, 15000, true, true, true, true, 'semestral', 180),
        ('plan-annual', 'Anual', 897.00, '["40.000 requisições por ano", "Análise IA de gráficos", "Chat integrado com GPT", "Diário de Trading", "Conteúdo educativo", "Suporte VIP", "Acesso beta"]', NULL, 40000, true, true, true, true, 'anual', 365)
      ON CONFLICT (id) DO NOTHING
    `;

    // Update existing plans to add journal access for paid plans
    await sql`
      UPDATE plans 
      SET has_journal_access = true, has_educational_access = true, has_chat_access = true,
          features = CASE 
            WHEN id = 'plan-monthly' THEN '["3.000 requisições por mês", "Análise IA de gráficos", "Chat integrado com GPT", "Diário de Trading", "Suporte básico"]'::jsonb
            WHEN id = 'plan-semester' THEN '["20.000 requisições por período", "Análise IA de gráficos", "Chat integrado com GPT", "Diário de Trading", "Conteúdo educativo", "Suporte prioritário"]'::jsonb
            ELSE features
          END
      WHERE id IN ('plan-monthly', 'plan-semester')
    `;

    // Insert admin user (if they don't exist)
    await sql`
      INSERT INTO users (id, email, name, phone, password_hash, role, language, timezone, currency)
      VALUES 
        ('admin-user-id-123', 'admin@teste.com', 'Administrator', '+5511999999999', '$2b$12$IherGPsFT1UmXcU7wyIyxuPC8SQ6VJ7cwB6t/KIdCGPw6EIRMr2bi', 'ADMIN', 'pt', 'UTC-3', 'BRL')
      ON CONFLICT (email) DO NOTHING
    `;

    // Insert demo user with plan access (if they don't exist)
    await sql`
      INSERT INTO users (id, email, name, phone, password_hash, role, language, timezone, currency, plan_id, plan_start_date, cycle_start_date)
      VALUES 
        ('fd7a181a-6a3a-4315-8e7b-8b0ab2d8e079', 'user@example.com', 'NextGreen User', '+5511999999999', '$2b$12$U/zX9rOB2usWo/aQJyNn6Oq/Upy23TVgbF0aSaUeayQCeDsqKROi2', 'USER', 'pt', 'UTC-3', 'BRL', 'plan-monthly', now(), now())
      ON CONFLICT (email) DO NOTHING
    `;
    
    console.log('[DATABASE] Default data initialization completed');
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await this.db.select().from(users);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const result = await this.db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async deleteUser(id: string): Promise<boolean> {
    try {
      // Delete user's related data in order (to respect foreign key constraints)
      // First delete learning progress
      await this.db.delete(learningProgress).where(eq(learningProgress.userId, id));
      
      // Delete trade journals
      await this.db.delete(tradeJournal).where(eq(tradeJournal.userId, id));
      
      // Delete chart analyses
      await this.db.delete(chartAnalyses).where(eq(chartAnalyses.userId, id));
      
      // Finally delete the user
      const result = await this.db.delete(users).where(eq(users.id, id));
      
      return result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  // Chart analysis methods
  async getChartAnalyses(userId: string): Promise<ChartAnalysis[]> {
    return await this.db.select().from(chartAnalyses)
      .where(eq(chartAnalyses.userId, userId))
      .orderBy(desc(chartAnalyses.createdAt));
  }

  async getChartAnalysis(id: string): Promise<ChartAnalysis | undefined> {
    const result = await this.db.select().from(chartAnalyses).where(eq(chartAnalyses.id, id)).limit(1);
    return result[0];
  }

  async createChartAnalysis(analysis: InsertChartAnalysis): Promise<ChartAnalysis> {
    const result = await this.db.insert(chartAnalyses).values(analysis).returning();
    return result[0];
  }

  // Trade journal methods
  async getTradeJournals(userId: string): Promise<TradeJournal[]> {
    return await this.db.select().from(tradeJournal)
      .where(eq(tradeJournal.userId, userId))
      .orderBy(desc(tradeJournal.date));
  }

  async getTradeJournal(id: string): Promise<TradeJournal | undefined> {
    const result = await this.db.select().from(tradeJournal).where(eq(tradeJournal.id, id)).limit(1);
    return result[0];
  }

  async createTradeJournal(entry: InsertTradeJournal): Promise<TradeJournal> {
    // Calculate result automatically based on binary options rules
    let calculatedResult: number;
    
    if (entry.outcome === 'loss') {
      // Loss: result is negative investment amount
      calculatedResult = -(entry.investmentAmount || 0);
    } else if (entry.outcome === 'win') {
      // Win: result is investment amount × payout
      const payout = entry.payout || 0;
      calculatedResult = (entry.investmentAmount || 0) * payout;
    } else {
      calculatedResult = 0;
    }
    
    // Convert numbers to strings for decimal fields
    const dbEntry = {
      ...entry,
      investmentAmount: (entry.investmentAmount || 0).toString(),
      payout: entry.payout ? entry.payout.toString() : null,
      result: calculatedResult.toString()
    };
    
    const result = await this.db.insert(tradeJournal).values(dbEntry).returning();
    return result[0];
  }

  async updateTradeJournal(id: string, updates: Partial<InsertTradeJournal>): Promise<TradeJournal | undefined> {
    const dbUpdates: any = { ...updates };
    
    // Calculate result automatically if outcome or investment data changes
    if (updates.outcome || updates.investmentAmount || updates.payout) {
      // Get current entry to have all values
      const current = await this.db.select().from(tradeJournal).where(eq(tradeJournal.id, id)).limit(1);
      if (current[0]) {
        const currentEntry = current[0];
        const newOutcome = updates.outcome || currentEntry.outcome;
        const newInvestment = updates.investmentAmount || Number(currentEntry.investmentAmount || 0);
        const newPayout = updates.payout || Number(currentEntry.payout || 0);
        
        let calculatedResult: number;
        if (newOutcome === 'loss') {
          calculatedResult = -newInvestment;
        } else if (newOutcome === 'win') {
          calculatedResult = newInvestment * newPayout;
        } else {
          calculatedResult = 0;
        }
        
        dbUpdates.result = calculatedResult.toString();
      }
    }
    
    // Convert numbers to strings for decimal fields
    if (updates.investmentAmount !== undefined) {
      dbUpdates.investmentAmount = updates.investmentAmount.toString();
    }
    if (updates.payout !== undefined) {
      dbUpdates.payout = updates.payout ? updates.payout.toString() : null;
    }
    
    const result = await this.db.update(tradeJournal).set(dbUpdates).where(eq(tradeJournal.id, id)).returning();
    return result[0];
  }

  async deleteTradeJournal(id: string): Promise<boolean> {
    const result = await this.db.delete(tradeJournal).where(eq(tradeJournal.id, id));
    return result.rowCount > 0;
  }

  // Learning progress methods
  async getLearningProgress(userId: string): Promise<LearningProgress[]> {
    return await this.db.select().from(learningProgress)
      .where(eq(learningProgress.userId, userId));
  }

  async updateLearningProgress(userId: string, topicId: string, completed: boolean): Promise<LearningProgress> {
    // Try to find existing progress
    const existing = await this.db.select().from(learningProgress)
      .where(and(
        eq(learningProgress.userId, userId),
        eq(learningProgress.topicId, topicId)
      )).limit(1);

    if (existing[0]) {
      // Update existing progress
      const result = await this.db.update(learningProgress)
        .set({ 
          completed, 
          completedAt: completed ? new Date() : null 
        })
        .where(eq(learningProgress.id, existing[0].id))
        .returning();
      return result[0];
    } else {
      // Create new progress entry
      const result = await this.db.insert(learningProgress)
        .values({
          userId,
          topicId,
          topicTitle: `Topic ${topicId}`,
          completed,
          completedAt: completed ? new Date() : null
        })
        .returning();
      return result[0];
    }
  }

  // Plan methods
  async getPlan(id: string | null): Promise<Plan | undefined> {
    if (!id) return undefined;
    const result = await this.db.select().from(plans).where(eq(plans.id, id)).limit(1);
    return result[0];
  }

  async getAllPlans(): Promise<Plan[]> {
    return await this.db.select().from(plans).where(eq(plans.isActive, true));
  }

  // Analysis count for limits
  async getAnalysisCount(userId: string, cycleStart: Date): Promise<number> {
    const result = await this.db.select().from(chartAnalyses)
      .where(and(
        eq(chartAnalyses.userId, userId),
        // Assuming createdAt is greater than cycleStart
      ));
    return result.length;
  }

  // Get users with expired plans
  async getUsersWithExpiredPlans(now: Date): Promise<User[]> {
    const result = await this.db.select().from(users)
      .where(
        and(
          // Only users with active plans
          isNotNull(users.planId),
          isNotNull(users.planExpiresAt),
          // Plan has expired
          lte(users.planExpiresAt, now)
        )
      );
    return result;
  }

  // Pending purchase methods (Kirvano webhook integration)
  async createPendingPurchase(purchase: InsertPendingPurchase): Promise<PendingPurchase> {
    const result = await this.db.insert(pendingPurchases)
      .values({
        ...purchase,
        customerDocument: purchase.customerDocument || null,
        customerPhone: purchase.customerPhone || null,
        chargeFrequency: purchase.chargeFrequency || null,
        nextChargeDate: purchase.nextChargeDate || null,
        webhookData: purchase.webhookData || null,
        isProcessed: false,
      })
      .returning();
    return result[0];
  }

  async getPendingPurchaseByEmail(email: string): Promise<PendingPurchase | undefined> {
    const result = await this.db.select().from(pendingPurchases)
      .where(and(
        eq(pendingPurchases.customerEmail, email),
        eq(pendingPurchases.isProcessed, false)
      ))
      .limit(1);
    return result[0];
  }

  async markPendingPurchaseAsProcessed(id: string, userId: string): Promise<void> {
    await this.db.update(pendingPurchases)
      .set({
        isProcessed: true,
        processedAt: new Date(),
        processedUserId: userId,
      })
      .where(eq(pendingPurchases.id, id));
  }

  async getAllPendingPurchases(): Promise<PendingPurchase[]> {
    return await this.db.select().from(pendingPurchases)
      .orderBy(desc(pendingPurchases.createdAt));
  }
}