import { Request, Response, NextFunction } from 'express';
import { activityLogger } from '../activity-logger';

// Middleware to track page views automatically
export const trackPageViews = (req: Request, res: Response, next: NextFunction) => {
  // Only track certain API endpoints and page loads
  const path = req.path;
  const method = req.method;
  
  // Track important page visits
  if (method === 'GET' && (
    path.startsWith('/api/user/') ||
    path.includes('/dashboard') ||
    path.includes('/swing-trading') ||
    path.includes('/scalp-trading') ||
    path.includes('/settings') ||
    path.includes('/journal') ||
    path.includes('/learning')
  )) {
    const userId = (req as any).user?.id || null;
    const pageName = getPageName(path);
    
    activityLogger.logActivity(
      'PAGE_VIEW',
      userId,
      `Visualizou ${pageName}`,
      req.ip || 'Unknown',
      req.get('User-Agent') || 'Unknown',
      { path, method }
    );
  }
  
  next();
};

// Helper function to get friendly page names
function getPageName(path: string): string {
  if (path.includes('dashboard')) return 'dashboard principal';
  if (path.includes('swing-trading')) return 'análise swing trading';
  if (path.includes('scalp-trading')) return 'análise scalp trading';
  if (path.includes('settings')) return 'configurações';
  if (path.includes('journal')) return 'diário de trading';
  if (path.includes('learning')) return 'centro de aprendizado';
  if (path.includes('/user/')) return 'perfil do usuário';
  return path.replace('/api/', '').replace('/', '');
}

// Middleware to track plan changes
export const trackPlanChange = (req: Request, res: Response, next: NextFunction) => {
  const originalSend = res.send;
  
  res.send = function(body: any) {
    // Check if this is a successful plan change
    if (res.statusCode === 200 && req.path.includes('plan') && req.method === 'PATCH') {
      const userId = (req as any).user?.id || null;
      const planData = req.body;
      
      activityLogger.logActivity(
        'PLAN_CHANGE',
        userId,
        `Mudou para o plano: ${planData.planId || 'N/A'}`,
        req.ip || 'Unknown',
        req.get('User-Agent') || 'Unknown',
        { newPlan: planData.planId }
      );
    }
    
    return originalSend.call(this, body);
  };
  
  next();
};