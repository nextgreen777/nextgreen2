interface OpenAIUsageData {
  id: string;
  timestamp: Date;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  operation: 'chart_analysis' | 'chat_response' | 'chart_validation' | 'trade_review';
  userId?: string;
  success: boolean;
  error?: string;
}

class OpenAITracker {
  private usageData: OpenAIUsageData[] = [];
  private requestCount = 0;

  // Track a real OpenAI request
  trackRequest(data: Omit<OpenAIUsageData, 'id' | 'timestamp'>) {
    const usage: OpenAIUsageData = {
      id: `openai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...data
    };

    this.usageData.push(usage);
    this.requestCount++;

    // Keep only last 1000 requests for performance
    if (this.usageData.length > 1000) {
      this.usageData = this.usageData.slice(-1000);
    }

    console.log(`[OPENAI-TRACKER] Real usage tracked: ${data.model} - ${data.totalTokens} tokens - ${data.operation}`);
  }

  // Get real usage statistics
  getRealUsageStats() {
    if (this.usageData.length === 0) {
      return {
        totalRequests: 0,
        totalTokens: 0,
        popularModels: [],
        todayRequests: 0,
        todayTokens: 0,
        averageTokensPerRequest: 0,
        successRate: 100
      };
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const todayData = this.usageData.filter(usage => usage.timestamp >= today);
    const totalTokens = this.usageData.reduce((sum, usage) => sum + usage.totalTokens, 0);
    const successfulRequests = this.usageData.filter(usage => usage.success).length;
    
    // Calculate model usage
    const modelCounts = this.usageData.reduce((acc, usage) => {
      acc[usage.model] = (acc[usage.model] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const popularModels = Object.entries(modelCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([model, count]) => ({
        model,
        percentage: Math.round((count / this.usageData.length) * 100),
        count
      }));

    return {
      totalRequests: this.usageData.length,
      totalTokens,
      popularModels,
      todayRequests: todayData.length,
      todayTokens: todayData.reduce((sum, usage) => sum + usage.totalTokens, 0),
      averageTokensPerRequest: Math.round(totalTokens / this.usageData.length),
      successRate: Math.round((successfulRequests / this.usageData.length) * 100)
    };
  }

  // Get recent usage for activity feed
  getRecentUsage(limit = 10): OpenAIUsageData[] {
    return this.usageData
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Get usage by operation type
  getUsageByOperation() {
    const operations = this.usageData.reduce((acc, usage) => {
      acc[usage.operation] = (acc[usage.operation] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(operations).map(([operation, count]) => ({
      operation,
      count,
      percentage: Math.round((count / this.usageData.length) * 100)
    }));
  }
}

// Global instance
export const openaiTracker = new OpenAITracker();

// Wrapper function to track OpenAI calls
export function trackOpenAICall<T>(
  operation: OpenAIUsageData['operation'],
  model: string,
  userId?: string
) {
  return async (apiCall: () => Promise<{ response: T; usage?: any }>): Promise<T> => {
    const startTime = Date.now();
    
    try {
      const result = await apiCall();
      
      // Extract token usage from OpenAI response
      const usage = result.usage;
      const promptTokens = usage?.prompt_tokens || 0;
      const completionTokens = usage?.completion_tokens || 0;
      const totalTokens = usage?.total_tokens || promptTokens + completionTokens;
      
      // Track successful request
      openaiTracker.trackRequest({
        model,
        promptTokens,
        completionTokens,
        totalTokens,
        operation,
        userId,
        success: true
      });

      return result.response;
    } catch (error) {
      // Track failed request
      openaiTracker.trackRequest({
        model,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        operation,
        userId,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      throw error;
    }
  };
}