import type { Request, Response, NextFunction } from "express";
import { getUserByToken, verifyToken } from "./auth";
import type { User } from "@shared/schema";

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
      userId?: string;
    }
  }
}

// Authentication middleware - requires valid token
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix
    const user = await getUserByToken(token);

    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Authentication failed" });
  }
}

// Admin authorization middleware - requires ADMIN role
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

// User isolation middleware - ensures user can only access their own data
export function requireUserOwnership(userIdParam: string = "userId") {
  return (req: Request, res: Response, next: NextFunction) => {
    const requestedUserId = req.params[userIdParam] || req.body.userId || req.query.userId;
    
    // Admin can access any user's data
    if (req.user?.role === "ADMIN") {
      return next();
    }

    // User can only access their own data
    if (!req.userId || req.userId !== requestedUserId) {
      return res.status(403).json({ error: "Access denied - insufficient permissions" });
    }

    next();
  };
}

// Optional auth middleware - sets user if token is valid but doesn't require it
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const user = await getUserByToken(token);
      
      if (user && user.isActive) {
        req.user = user;
        req.userId = user.id;
      }
    }
    next();
  } catch (error) {
    // Continue without auth if token is invalid
    next();
  }
}

// Route protection wrapper
export function protectRoute(
  handler: (req: Request, res: Response, next: NextFunction) => void | Promise<void>,
  options: {
    requireAuth?: boolean;
    requireAdmin?: boolean;
    requireOwnership?: string;
  } = {}
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const middlewares: Array<(req: Request, res: Response, next: NextFunction) => void | Promise<void>> = [];

      if (options.requireAuth || options.requireAdmin || options.requireOwnership) {
        middlewares.push(async (req, res, next) => {
          await requireAuth(req, res, next);
        });
      }

      if (options.requireAdmin) {
        middlewares.push((req, res, next) => {
          requireAdmin(req, res, next);
        });
      }

      if (options.requireOwnership) {
        middlewares.push((req, res, next) => {
          requireUserOwnership(options.requireOwnership)(req, res, next);
        });
      }

      // Execute middlewares sequentially
      let i = 0;
      const runNext = async (): Promise<void> => {
        if (i < middlewares.length) {
          const middleware = middlewares[i++];
          return new Promise((resolve, reject) => {
            middleware(req, res, (err?: any) => {
              if (err) reject(err);
              else resolve(runNext());
            });
          });
        }
      };

      await runNext();
      await handler(req, res, next);
    } catch (error) {
      console.error("Route protection error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}