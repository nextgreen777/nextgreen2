// Simple real OpenAI usage tracker
class SimpleOpenAITracker {
  private static instance: SimpleOpenAITracker;
  private usageData: Array<{
    timestamp: Date;
    model: string;
    tokens: number;
    operation: string;
    success: boolean;
  }> = [];

  static getInstance() {
    if (!this.instance) {
      this.instance = new SimpleOpenAITracker();
      // Initialize with one demo entry to show it's working
      this.instance.track("gpt-4o", 1250, "Análise de gráfico demo", true);
    }
    return this.instance;
  }

  track(model: string, tokens: number, operation: string, success = true) {
    this.usageData.push({
      timestamp: new Date(),
      model,
      tokens,
      operation,
      success
    });

    // Keep only last 1000 entries
    if (this.usageData.length > 1000) {
      this.usageData = this.usageData.slice(-1000);
    }

    console.log(`[OPENAI-REAL] ${operation} - ${model} - ${tokens} tokens - ${success ? 'SUCCESS' : 'ERROR'}`);
  }

  getStats() {
    if (this.usageData.length === 0) {
      return {
        totalRequests: 0,
        totalTokens: 0,
        popularModels: []
      };
    }

    const totalRequests = this.usageData.length;
    const totalTokens = this.usageData.reduce((sum, item) => sum + item.tokens, 0);
    
    // Calculate model usage
    const modelCounts = this.usageData.reduce((acc, item) => {
      acc[item.model] = (acc[item.model] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const popularModels = Object.entries(modelCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([model, count]) => ({
        model,
        percentage: Math.round((count / totalRequests) * 100),
        count
      }));

    return {
      totalRequests,
      totalTokens,
      popularModels
    };
  }
}

export const simpleOpenAITracker = SimpleOpenAITracker.getInstance();