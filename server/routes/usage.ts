import { Router } from "express";
import { requireAuth } from "../middleware";
import { getUserUsage } from "../middleware/requestTracking";

export const usageRouter = Router();

// Apply auth middleware to all routes
usageRouter.use(requireAuth);

// Get current user's usage status
usageRouter.get("/status", async (req, res) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const usage = await getUserUsage(userId);
    
    if (!usage) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ usage });
  } catch (error) {
    console.error("Error fetching user usage:", error);
    res.status(500).json({ error: "Failed to fetch usage status" });
  }
});