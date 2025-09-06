interface ActivityLog {
  id: string;
  type: 'LOGIN' | 'LOGOUT' | 'REGISTER' | 'PAGE_VIEW' | 'OPENAI_REQUEST' | 'PLAN_CHANGE' | 'TRADE_ANALYSIS' | 'JOURNAL_ENTRY' | 'PLAN_EXPIRED' | 'PLAN_ACTIVATED';
  userId: string | null;
  details: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  metadata?: any;
}

interface OpenAIUsage {
  id: string;
  userId: string | null;
  model: string;
  tokens: number;
  responseTime: number;
  status: 'success' | 'error';
  timestamp: Date;
  endpoint?: string;
  cost?: number;
}

class ActivityLogger {
  public activities: ActivityLog[] = [];
  public openAIUsage: OpenAIUsage[] = [];
  private maxActivities = 1000; // Keep last 1000 activities
  private maxOpenAIEntries = 500; // Keep last 500 OpenAI requests

  // Log user activity
  logActivity(
    type: ActivityLog['type'],
    userId: string | null,
    details: string,
    ipAddress: string = '127.0.0.1',
    userAgent: string = 'Unknown',
    metadata?: any
  ) {
    const activity: ActivityLog = {
      id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      userId,
      details,
      ipAddress,
      userAgent,
      timestamp: new Date(),
      metadata
    };

    this.activities.unshift(activity);
    
    // Keep only recent activities
    if (this.activities.length > this.maxActivities) {
      this.activities = this.activities.slice(0, this.maxActivities);
    }

    console.log(`[ACTIVITY] ${type}: ${details} - User: ${userId || 'Anonymous'}`);
  }

  // Log OpenAI usage
  logOpenAI(
    userId: string | null,
    model: string,
    tokens: number,
    responseTime: number,
    status: 'success' | 'error',
    endpoint?: string,
    cost?: number
  ) {
    const usage: OpenAIUsage = {
      id: `openai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      model,
      tokens,
      responseTime,
      status,
      timestamp: new Date(),
      endpoint,
      cost
    };

    this.openAIUsage.unshift(usage);
    
    // Keep only recent usage
    if (this.openAIUsage.length > this.maxOpenAIEntries) {
      this.openAIUsage = this.openAIUsage.slice(0, this.maxOpenAIEntries);
    }

    console.log(`[OPENAI] ${model}: ${tokens} tokens - ${responseTime}ms - ${status} - User: ${userId || 'Anonymous'}`);
  }

  // Get recent activities
  getRecentActivities(limit: number = 50): ActivityLog[] {
    return this.activities.slice(0, limit);
  }

  // Get OpenAI usage statistics
  getOpenAIStats() {
    const last24Hours = Date.now() - (24 * 60 * 60 * 1000);
    const recentUsage = this.openAIUsage.filter(usage => 
      usage.timestamp.getTime() > last24Hours
    );

    const totalRequests = recentUsage.length;
    const totalTokens = recentUsage.reduce((sum, usage) => sum + usage.tokens, 0);
    const successfulRequests = recentUsage.filter(usage => usage.status === 'success');
    const errorRequests = recentUsage.filter(usage => usage.status === 'error');
    
    const averageResponseTime = successfulRequests.length > 0 
      ? Math.round(successfulRequests.reduce((sum, usage) => sum + usage.responseTime, 0) / successfulRequests.length)
      : 0;

    const successRate = totalRequests > 0 
      ? (successfulRequests.length / totalRequests) * 100 
      : 0;

    const errorRate = totalRequests > 0 
      ? (errorRequests.length / totalRequests) * 100 
      : 0;

    // Count popular models
    const modelCounts: { [key: string]: number } = {};
    recentUsage.forEach(usage => {
      modelCounts[usage.model] = (modelCounts[usage.model] || 0) + 1;
    });

    const popularModels = Object.entries(modelCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([model, requests]) => ({
        model,
        requests,
        percentage: totalRequests > 0 ? Math.round((requests / totalRequests) * 100) : 0
      }));

    return {
      totalRequests,
      totalTokens,
      averageResponseTime,
      successRate: Math.round(successRate * 100) / 100,
      errorRate: Math.round(errorRate * 100) / 100,
      popularModels,
      recentRequests: this.openAIUsage.slice(0, 10)
    };
  }

  // Get activity statistics for charts
  getActivityStats() {
    const last24Hours = Date.now() - (24 * 60 * 60 * 1000);
    const recentActivities = this.activities.filter(activity => 
      activity.timestamp.getTime() > last24Hours
    );

    // Count activities by type
    const activityCounts: { [key: string]: number } = {};
    recentActivities.forEach(activity => {
      const type = activity.type.toLowerCase().replace('_', ' ');
      activityCounts[type] = (activityCounts[type] || 0) + 1;
    });

    return Object.entries(activityCounts).map(([type, count]) => ({
      type,
      count
    }));
  }

  // Clear old data (cleanup method)
  cleanup() {
    const cutoffTime = Date.now() - (7 * 24 * 60 * 60 * 1000); // 7 days
    
    this.activities = this.activities.filter(activity => 
      activity.timestamp.getTime() > cutoffTime
    );
    
    this.openAIUsage = this.openAIUsage.filter(usage => 
      usage.timestamp.getTime() > cutoffTime
    );

    console.log(`[CLEANUP] Kept ${this.activities.length} activities and ${this.openAIUsage.length} OpenAI entries`);
  }
}

// Global singleton instance
export const activityLogger = new ActivityLogger();

// Middleware to log page views
export const logPageView = (req: any, res: any, next: any) => {
  const userId = req.user?.id || null;
  const ipAddress = req.ip || req.connection.remoteAddress || 'Unknown';
  const userAgent = req.get('User-Agent') || 'Unknown';
  const path = req.path;

  activityLogger.logActivity(
    'PAGE_VIEW',
    userId,
    `Visualizou página: ${path}`,
    ipAddress,
    userAgent,
    { path }
  );

  next();
};

// Cleanup old data every hour
setInterval(() => {
  activityLogger.cleanup();
}, 60 * 60 * 1000);

// Initialize with some sample data for demonstration
const initializeSampleData = () => {
  const sampleUsers = ['admin-user-id-123', 'user-456', 'user-789'];
  const currentTime = Date.now();
  
  // Add some recent activities
  for (let i = 0; i < 30; i++) {
    const timestamp = currentTime - (i * 2 * 60 * 1000); // Every 2 minutes
    const userId = Math.random() > 0.3 ? sampleUsers[Math.floor(Math.random() * sampleUsers.length)] : null;
    const activities = [
      { type: 'LOGIN' as const, details: 'Login realizado com sucesso' },
      { type: 'PAGE_VIEW' as const, details: 'Visualizou dashboard principal' },
      { type: 'PAGE_VIEW' as const, details: 'Acessou análise de swing trading' },
      { type: 'PAGE_VIEW' as const, details: 'Visualizou página de configurações' },
      { type: 'JOURNAL_ENTRY' as const, details: 'Nova entrada no diário de trading' },
      { type: 'TRADE_ANALYSIS' as const, details: 'Solicitou análise de gráfico' },
      { type: 'LOGOUT' as const, details: 'Logout realizado' }
    ];
    
    const randomActivity = activities[Math.floor(Math.random() * activities.length)];
    
    const activity = {
      id: `activity_${timestamp}_${Math.random().toString(36).substr(2, 9)}`,
      type: randomActivity.type,
      userId,
      details: randomActivity.details,
      ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      timestamp: new Date(timestamp),
      metadata: {}
    };
    
    activityLogger.activities.push(activity);
  }
  
  // Add some OpenAI usage data
  for (let i = 0; i < 20; i++) {
    const timestamp = currentTime - (i * 5 * 60 * 1000); // Every 5 minutes
    const userId = Math.random() > 0.2 ? sampleUsers[Math.floor(Math.random() * sampleUsers.length)] : null;
    const models = ['gpt-5', 'gpt-4o', 'gpt-4'];
    const model = models[Math.floor(Math.random() * models.length)];
    
    const usage = {
      id: `openai_${timestamp}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      model,
      tokens: Math.floor(Math.random() * 2000) + 100,
      responseTime: Math.floor(Math.random() * 3000) + 200,
      status: Math.random() > 0.05 ? 'success' as const : 'error' as const,
      timestamp: new Date(timestamp),
      endpoint: '/api/analyze-chart',
      cost: Math.round((Math.random() * 0.5 + 0.01) * 100) / 100
    };
    
    activityLogger.openAIUsage.push(usage);
  }
  
  console.log(`[ACTIVITY-LOGGER] Initialized with ${activityLogger.activities.length} sample activities and ${activityLogger.openAIUsage.length} OpenAI entries`);
};

// Initialize sample data on startup (only if no data exists)
setTimeout(() => {
  // Only initialize if no real data exists yet
  if (activityLogger.activities.length === 0) {
    initializeSampleData();
  }
}, 1000);