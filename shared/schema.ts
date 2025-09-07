import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["USER", "ADMIN"]);

// Plans table
export const plans = pgTable("plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  features: jsonb("features"), // JSON array of features
  analysisLimit: integer("analysis_limit"), // null = unlimited
  requestLimit: integer("request_limit").notNull().default(3000), // Monthly request limit
  cycleType: text("cycle_type").notNull().default("mensal"), // 'mensal', 'semestral', 'anual'
  cycleDays: integer("cycle_days").notNull().default(30), // Duration in days
  // Feature access controls
  hasJournalAccess: boolean("has_journal_access").default(false),
  hasSignalsAccess: boolean("has_signals_access").default(false),
  hasEducationalAccess: boolean("has_educational_access").default(false),
  hasAIAccess: boolean("has_ai_access").default(false),
  hasChatAccess: boolean("has_chat_access").default(false),
  hasAdvancedReports: boolean("has_advanced_reports").default(false),
  hasPrioritySupport: boolean("has_priority_support").default(false),
  hasVipSupport: boolean("has_vip_support").default(false),
  hasBetaAccess: boolean("has_beta_access").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"), // Campo para telefone
  passwordHash: text("password_hash").notNull(), // Changed from password to passwordHash
  role: userRoleEnum("role").default("USER").notNull(),
  planId: varchar("plan_id").references(() => plans.id),
  language: text("language").default("pt"),
  timezone: text("timezone").default("UTC-5"),
  currency: text("currency").default("USD"),
  defaultRisk: decimal("default_risk", { precision: 5, scale: 2 }).default("1.25"),
  defaultBalance: decimal("default_balance", { precision: 12, scale: 2 }).default("10000"),
  tradingStyle: text("trading_style").default("swing"),
  isActive: boolean("is_active").default(true),
  requestsUsed: integer("requests_used").default(0), // Current cycle requests used
  cycleStartDate: timestamp("cycle_start_date").defaultNow(), // When current cycle started
  planStartDate: timestamp("plan_start_date").defaultNow(), // When user started current plan
  planExpiresAt: timestamp("plan_expires_at"), // When current plan expires
  chatMessagesToday: integer("chat_messages_today").default(0), // Daily chat messages count
  lastChatDate: timestamp("last_chat_date"), // Last date user sent chat message
  createdAt: timestamp("created_at").defaultNow(),
});

// Sessions table
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Analysis table (generic data analysis for any user feature)
export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  input: jsonb("input").notNull(), // Input data/parameters
  result: jsonb("result"), // Analysis results
  type: text("type").notNull(), // 'chart', 'risk', 'trade', etc.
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
  asset: text("asset").notNull(), // Par de moedas (ex: EUR/USD)
  investmentAmount: decimal("investment_amount", { precision: 12, scale: 2 }).notNull(), // Valor investido
  payout: decimal("payout", { precision: 5, scale: 4 }), // Percentual do payout (ex: 0.92 para 92%)
  outcome: text("outcome").notNull(), // 'win' | 'loss'
  result: decimal("result", { precision: 12, scale: 2 }), // Calculado automaticamente
  imageUrl: text("image_url"), // URL da imagem da operação
  notes: text("notes"), // Comentários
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

// Pending purchases from Kirvano webhooks (before user registration)
export const pendingPurchases = pgTable("pending_purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Customer info from webhook
  customerEmail: text("customer_email").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerDocument: text("customer_document"),
  customerPhone: text("customer_phone"),
  // Purchase info from webhook
  saleId: text("sale_id").notNull(),
  checkoutId: text("checkout_id").notNull(),
  totalPrice: text("total_price").notNull(),
  paymentMethod: text("payment_method").notNull(),
  // Plan info
  planType: text("plan_type").notNull(), // 'plan-monthly', 'plan-semester'
  purchaseType: text("purchase_type").notNull(), // 'ONE_TIME', 'RECURRING'
  chargeFrequency: text("charge_frequency"), // 'MONTHLY', 'ANNUALLY'
  nextChargeDate: timestamp("next_charge_date"),
  // Webhook data
  webhookData: jsonb("webhook_data"), // Full webhook payload for reference
  // Status
  isProcessed: boolean("is_processed").default(false), // If user registered and plan activated
  processedAt: timestamp("processed_at"),
  processedUserId: varchar("processed_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Request usage tracking table
export const requestUsage = pgTable("request_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: varchar("plan_id").references(() => plans.id),
  requestType: text("request_type").notNull(), // 'analysis', 'chart', 'facebook_event', etc.
  endpoint: text("endpoint"), // API endpoint used
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  cycleMonth: text("cycle_month").notNull(), // YYYY-MM format for tracking monthly usage
  createdAt: timestamp("created_at").defaultNow(),
});

// Plan migration history table
export const planMigrations = pgTable("plan_migrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  fromPlanId: varchar("from_plan_id").references(() => plans.id),
  toPlanId: varchar("to_plan_id").references(() => plans.id),
  adminId: varchar("admin_id").references(() => users.id), // Admin who made the change
  reason: text("reason"), // Optional reason for migration
  previousRequestsUsed: integer("previous_requests_used").default(0),
  resetRequestsUsed: boolean("reset_requests_used").default(true), // Whether to reset usage
  createdAt: timestamp("created_at").defaultNow(),
});

// System configuration table for API settings and general config
export const systemConfig = pgTable("system_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(), // Configuration key (e.g., 'openai_model', 'max_requests_per_hour')
  value: jsonb("value").notNull(), // Configuration value (flexible JSON)
  description: text("description"), // Human-readable description
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// API keys and external service configurations
export const apiConfigurations = pgTable("api_configurations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  service: text("service").notNull(), // 'openai', 'stripe', 'facebook', etc.
  keyName: text("key_name").notNull(), // 'api_key', 'secret_key', 'webhook_url', etc.
  encryptedValue: text("encrypted_value"), // Encrypted API key/secret
  environment: text("environment").notNull().default("production"), // 'development', 'production'
  isActive: boolean("is_active").default(true),
  lastUsed: timestamp("last_used"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Admin audit logs for tracking admin actions
export const adminLogs = pgTable("admin_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").references(() => users.id).notNull(),
  action: text("action").notNull(), // 'user_created', 'plan_changed', 'config_updated', etc.
  targetType: text("target_type"), // 'user', 'plan', 'config', etc.
  targetId: varchar("target_id"), // ID of the affected resource
  details: jsonb("details"), // Additional details about the action
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// OpenAI specific configurations and usage tracking
export const openaiUsage = pgTable("openai_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  requestType: text("request_type").notNull(), // 'chart_analysis', 'chat', 'image_generation'
  model: text("model").notNull(), // 'gpt-4', 'gpt-3.5-turbo', 'dall-e-3'
  tokensUsed: integer("tokens_used").default(0),
  cost: decimal("cost", { precision: 10, scale: 6 }), // Cost in USD
  responseTime: integer("response_time"), // Response time in milliseconds
  status: text("status").notNull().default("success"), // 'success', 'error', 'timeout'
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Email and notification logs
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  type: text("type").notNull(), // 'email', 'push', 'sms', 'in_app'
  channel: text("channel"), // 'welcome', 'plan_expiry', 'trade_alert', etc.
  title: text("title").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'sent', 'delivered', 'failed'
  sentAt: timestamp("sent_at"),
  readAt: timestamp("read_at"),
  metadata: jsonb("metadata"), // Additional data like email template, recipient info
  createdAt: timestamp("created_at").defaultNow(),
});

// File uploads and management
export const fileUploads = pgTable("file_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSize: integer("file_size").notNull(), // Size in bytes
  filePath: text("file_path").notNull(), // Path where file is stored
  fileUrl: text("file_url"), // Public URL if accessible
  category: text("category").default("chart"), // 'chart', 'profile', 'document', etc.
  isProcessed: boolean("is_processed").default(false),
  processingStatus: text("processing_status").default("pending"), // 'pending', 'processing', 'completed', 'failed'
  metadata: jsonb("metadata"), // Additional file metadata
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert Schemas
export const insertPlanSchema = createInsertSchema(plans).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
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
  result: true, // Result is calculated automatically
}).extend({
  date: z.string().transform((dateString) => {
    // Parse YYYY-MM-DD as local date to avoid timezone issues
    const [year, month, day] = dateString.split('-').map(Number);
    // Create date at noon local time to avoid timezone edge cases
    const localDate = new Date(year, month - 1, day, 12, 0, 0, 0);
    console.log(`Date transform: ${dateString} -> ${localDate.toString()}`);
    return localDate;
  }),
  investmentAmount: z.coerce.number(), // Valor investido
  payout: z.coerce.number().optional(), // Percentual do payout (só necessário para wins)
});

export const insertLearningProgressSchema = createInsertSchema(learningProgress).omit({
  id: true,
  createdAt: true,
});

export const insertRequestUsageSchema = createInsertSchema(requestUsage).omit({
  id: true,
  createdAt: true,
});

export const insertPlanMigrationSchema = createInsertSchema(planMigrations).omit({
  id: true,
  createdAt: true,
});

export const insertSystemConfigSchema = createInsertSchema(systemConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertApiConfigurationSchema = createInsertSchema(apiConfigurations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdminLogSchema = createInsertSchema(adminLogs).omit({
  id: true,
  createdAt: true,
});

export const insertOpenaiUsageSchema = createInsertSchema(openaiUsage).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertFileUploadSchema = createInsertSchema(fileUploads).omit({
  id: true,
  createdAt: true,
});

export const insertPendingPurchaseSchema = createInsertSchema(pendingPurchases).omit({
  id: true,
  createdAt: true,
  processedAt: true,
  processedUserId: true,
});

// Types
export type Plan = typeof plans.$inferSelect;
export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type ChartAnalysis = typeof chartAnalyses.$inferSelect;
export type InsertChartAnalysis = z.infer<typeof insertChartAnalysisSchema>;
export type TradeJournal = typeof tradeJournal.$inferSelect;
export type InsertTradeJournal = z.infer<typeof insertTradeJournalSchema>;
export type LearningProgress = typeof learningProgress.$inferSelect;
export type InsertLearningProgress = z.infer<typeof insertLearningProgressSchema>;
export type RequestUsage = typeof requestUsage.$inferSelect;
export type InsertRequestUsage = z.infer<typeof insertRequestUsageSchema>;
export type PlanMigration = typeof planMigrations.$inferSelect;
export type InsertPlanMigration = z.infer<typeof insertPlanMigrationSchema>;
export type SystemConfig = typeof systemConfig.$inferSelect;
export type InsertSystemConfig = z.infer<typeof insertSystemConfigSchema>;
export type ApiConfiguration = typeof apiConfigurations.$inferSelect;
export type InsertApiConfiguration = z.infer<typeof insertApiConfigurationSchema>;
export type AdminLog = typeof adminLogs.$inferSelect;
export type InsertAdminLog = z.infer<typeof insertAdminLogSchema>;
export type OpenaiUsage = typeof openaiUsage.$inferSelect;
export type InsertOpenaiUsage = z.infer<typeof insertOpenaiUsageSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type FileUpload = typeof fileUploads.$inferSelect;
export type InsertFileUpload = z.infer<typeof insertFileUploadSchema>;
export type PendingPurchase = typeof pendingPurchases.$inferSelect;
export type InsertPendingPurchase = z.infer<typeof insertPendingPurchaseSchema>;
