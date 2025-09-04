import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  password: text("password").notNull(),
  language: text("language").default("en"),
  timezone: text("timezone").default("UTC-5"),
  currency: text("currency").default("USD"),
  defaultRisk: decimal("default_risk", { precision: 5, scale: 2 }).default("1.25"),
  defaultBalance: decimal("default_balance", { precision: 12, scale: 2 }).default("10000"),
  tradingStyle: text("trading_style").default("swing"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chartAnalyses = pgTable("chart_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: text("type").notNull(), // 'swing' | 'scalp'
  imageUrl: text("image_url"),
  analysis: jsonb("analysis"), // AI analysis results
  confidence: integer("confidence"),
  pattern: text("pattern"),
  recommendation: text("recommendation"),
  entryPrice: decimal("entry_price", { precision: 12, scale: 2 }),
  stopLoss: decimal("stop_loss", { precision: 12, scale: 2 }),
  takeProfit: decimal("take_profit", { precision: 12, scale: 2 }),
  riskReward: decimal("risk_reward", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tradeJournal = pgTable("trade_journal", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  date: timestamp("date").notNull(),
  asset: text("asset").notNull(),
  type: text("type").notNull(), // 'swing' | 'scalp' | 'day'
  setup: text("setup").notNull(),
  risk: decimal("risk", { precision: 12, scale: 2 }).notNull(),
  result: decimal("result", { precision: 12, scale: 2 }),
  notes: text("notes"),
  outcome: text("outcome"), // 'win' | 'loss' | 'breakeven'
  createdAt: timestamp("created_at").defaultNow(),
});

export const learningProgress = pgTable("learning_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  topicId: text("topic_id").notNull(),
  topicTitle: text("topic_title").notNull(),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertChartAnalysisSchema = createInsertSchema(chartAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertTradeJournalSchema = createInsertSchema(tradeJournal).omit({
  id: true,
  createdAt: true,
});

export const insertLearningProgressSchema = createInsertSchema(learningProgress).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type ChartAnalysis = typeof chartAnalyses.$inferSelect;
export type InsertChartAnalysis = z.infer<typeof insertChartAnalysisSchema>;
export type TradeJournal = typeof tradeJournal.$inferSelect;
export type InsertTradeJournal = z.infer<typeof insertTradeJournalSchema>;
export type LearningProgress = typeof learningProgress.$inferSelect;
export type InsertLearningProgress = z.infer<typeof insertLearningProgressSchema>;
