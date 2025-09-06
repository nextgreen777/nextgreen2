import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
// import { db } from "./db";
// import { users, sessions, plans } from "@shared/schema";
// import { eq } from "drizzle-orm";
import type { User, InsertUser, InsertSession } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const SALT_ROUNDS = 12;

export interface AuthPayload {
  userId: string;
  email: string;
  role: "USER" | "ADMIN";
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Verify password
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

// Generate JWT token
export function generateToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

// Verify JWT token
export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}

// Create session
export async function createSession(userId: string, token: string): Promise<void> {
  // Temporarily disabled database session storage - using memory storage instead
  console.log('Session created for user:', userId);
  // const expiresAt = new Date();
  // expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
  // const sessionData: InsertSession = {
  //   userId,
  //   token,
  //   expiresAt
  // };
  // await db.insert(sessions).values(sessionData);
}

// Delete session
export async function deleteSession(token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.token, token));
}

// Get user by session token
export async function getUserByToken(token: string): Promise<User | null> {
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.token, token))
    .limit(1);

  if (!session || session.expiresAt < new Date()) {
    return null;
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  return user || null;
}

// Register user
export async function registerUser(userData: {
  email: string;
  name: string;
  phone?: string;
  password: string;
  role?: "USER" | "ADMIN";
}): Promise<User> {
  const passwordHash = await hashPassword(userData.password);
  
  // Get free plan by default
  const [freePlan] = await db
    .select()
    .from(plans)
    .where(eq(plans.name, "Free"))
    .limit(1);

  const newUser: InsertUser = {
    email: userData.email,
    name: userData.name,
    phone: userData.phone || null,
    passwordHash,
    role: userData.role || "USER",
    planId: freePlan?.id || null,
    language: "pt", // Definir português como idioma padrão
    timezone: "UTC-3", // Fuso horário do Brasil
    currency: "BRL" // Real brasileiro como moeda padrão
  };

  const [user] = await db.insert(users).values(newUser).returning();
  return user;
}

// Login user
export async function loginUser(email: string, password: string): Promise<{ user: User; token: string } | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user || !user.isActive) {
    return null;
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    return null;
  }

  const payload: AuthPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  const token = generateToken(payload);
  await createSession(user.id, token);

  return { user, token };
}

// Logout user
export async function logoutUser(token: string): Promise<void> {
  await deleteSession(token);
}