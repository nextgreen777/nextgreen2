interface SystemMetrics {
  requestsPerMinute: number;
  activeConnections: number;
  errorRate: number;
  onlineUsers: Set<string>;
  totalRequests: number;
  errorRequests: number;
  lastMinuteRequests: Array<{ timestamp: number; success: boolean }>;
}

class MetricsTracker {
  private metrics: SystemMetrics = {
    requestsPerMinute: 0,
    activeConnections: 0,
    errorRate: 0,
    onlineUsers: new Set(),
    totalRequests: 0,
    errorRequests: 0,
    lastMinuteRequests: []
  };

  private userSessions: Map<string, number> = new Map(); // userId -> lastSeen timestamp
  private connectionCount = 0;

  // Track a new request
  trackRequest(success: boolean = true) {
    const now = Date.now();
    this.metrics.totalRequests++;
    
    if (!success) {
      this.metrics.errorRequests++;
    }

    // Add to recent requests
    this.metrics.lastMinuteRequests.push({
      timestamp: now,
      success
    });

    // Clean old requests (keep only last minute)
    this.cleanOldRequests();
    
    // Update metrics
    this.updateMetrics();
  }

  // Track user activity (mark as online)
  trackUserActivity(userId: string) {
    if (userId) {
      this.metrics.onlineUsers.add(userId);
      this.userSessions.set(userId, Date.now());
    }
  }

  // Track connection
  trackConnection(increment: boolean = true) {
    if (increment) {
      this.connectionCount++;
    } else {
      this.connectionCount = Math.max(0, this.connectionCount - 1);
    }
    this.metrics.activeConnections = this.connectionCount;
  }

  // Clean old requests (older than 1 minute)
  private cleanOldRequests() {
    const oneMinuteAgo = Date.now() - (60 * 1000);
    this.metrics.lastMinuteRequests = this.metrics.lastMinuteRequests.filter(
      req => req.timestamp > oneMinuteAgo
    );
  }

  // Clean offline users (inactive for more than 5 minutes)
  private cleanOfflineUsers() {
    const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
    
    for (const [userId, lastSeen] of this.userSessions.entries()) {
      if (lastSeen < fiveMinutesAgo) {
        this.metrics.onlineUsers.delete(userId);
        this.userSessions.delete(userId);
      }
    }
  }

  // Update calculated metrics
  private updateMetrics() {
    // Requests per minute
    this.metrics.requestsPerMinute = this.metrics.lastMinuteRequests.length;
    
    // Error rate
    if (this.metrics.totalRequests > 0) {
      this.metrics.errorRate = (this.metrics.errorRequests / this.metrics.totalRequests) * 100;
    } else {
      this.metrics.errorRate = 0;
    }
  }

  // Get current metrics
  getMetrics() {
    this.cleanOldRequests();
    this.cleanOfflineUsers();
    this.updateMetrics();
    
    return {
      requestsPerMinute: this.metrics.requestsPerMinute,
      activeConnections: this.metrics.activeConnections,
      errorRate: Math.round(this.metrics.errorRate * 100) / 100,
      onlineUsers: this.metrics.onlineUsers.size,
      totalRequests: this.metrics.totalRequests,
      successRate: this.metrics.totalRequests > 0 
        ? ((this.metrics.totalRequests - this.metrics.errorRequests) / this.metrics.totalRequests) * 100
        : 100
    };
  }

  // Get response time average (simulated based on request patterns)
  getAverageResponseTime(): number {
    // Calculate based on recent activity
    const recentRequests = this.metrics.lastMinuteRequests.length;
    if (recentRequests === 0) return 45;
    
    // More requests = slightly higher response time (realistic)
    const baseTime = 45;
    const loadFactor = Math.min(recentRequests / 10, 3); // Max 3x increase
    return Math.round(baseTime + (loadFactor * 15));
  }
}

// Global instance
export const metricsTracker = new MetricsTracker();

// Middleware to track requests
export const trackRequestMetrics = (req: any, res: any, next: any) => {
  // Track user activity
  if (req.user?.id) {
    metricsTracker.trackUserActivity(req.user.id);
  }

  // Track connection
  metricsTracker.trackConnection(true);

  // Track request completion
  const originalSend = res.send;
  res.send = function(body: any) {
    const success = res.statusCode < 400;
    metricsTracker.trackRequest(success);
    metricsTracker.trackConnection(false); // Connection ended
    return originalSend.call(this, body);
  };

  next();
};

// Cleanup old data every 30 seconds
setInterval(() => {
  metricsTracker.getMetrics(); // This triggers cleanup
}, 30000);