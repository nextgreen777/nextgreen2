import { db } from "./db";
import { plans, users } from "@shared/schema";
import { hashPassword } from "./auth";
import type { InsertPlan, InsertUser } from "@shared/schema";

export async function seedDatabase() {
  console.log("🌱 Starting database seeding...");

  try {
    // Create plans first
    const plansData: InsertPlan[] = [
      {
        name: "Free",
        price: "0.00",
        features: [
          "5 chart analyses per month",
          "Basic pattern recognition", 
          "Trading journal",
          "Basic educational content"
        ]
      },
      {
        name: "Pro",
        price: "19.99",
        features: [
          "Unlimited chart analyses",
          "Advanced pattern recognition",
          "Real-time trading signals",
          "Personalized risk management",
          "Trading journal with analytics",
          "Educational content library",
          "Priority customer support",
          "Mobile app access"
        ]
      }
    ];

    // Insert plans
    const insertedPlans = await db.insert(plans).values(plansData).returning();
    console.log(`✅ Created ${insertedPlans.length} plans`);

    // Get the free plan for default user assignment
    const freePlan = insertedPlans.find(p => p.name === "Free");

    // Create admin user
    const adminData: InsertUser = {
      email: "admin@teste.com",
      name: "Administrator",
      passwordHash: await hashPassword("admin123"),
      role: "ADMIN",
      planId: freePlan?.id || null,
      language: "pt",
      timezone: "UTC-3",
      currency: "BRL"
    };

    const [adminUser] = await db.insert(users).values(adminData).returning();
    console.log(`✅ Created admin user: ${adminUser.email}`);

    // Create test user
    const testUserData: InsertUser = {
      email: "user@teste.com", 
      name: "Test User",
      passwordHash: await hashPassword("user123"),
      role: "USER",
      planId: freePlan?.id || null,
      language: "pt",
      timezone: "UTC-3",
      currency: "BRL"
    };

    const [testUser] = await db.insert(users).values(testUserData).returning();
    console.log(`✅ Created test user: ${testUser.email}`);

    console.log("🎉 Database seeding completed successfully!");
    
    return {
      plans: insertedPlans,
      admin: adminUser,
      testUser
    };

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Export for use in routes or other modules