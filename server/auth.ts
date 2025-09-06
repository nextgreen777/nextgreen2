import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import type { User, InsertUser } from "@shared/schema";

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

// Create session (simplified for in-memory storage)
export async function createSession(userId: string, token: string): Promise<void> {
  // In-memory storage doesn't need explicit session tracking
  // Token verification handles authentication
}

// Delete session (simplified for in-memory storage)
export async function deleteSession(token: string): Promise<void> {
  // In-memory storage doesn't need explicit session deletion
  // Token expiration is handled by JWT
}

// Get user by session token
export async function getUserByToken(token: string): Promise<User | null> {
  const payload = verifyToken(token);
  if (!payload) {
    return null;
  }

  const user = await storage.getUser(payload.userId);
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
  // Check if email already exists
  const existingUser = await storage.getUserByEmail(userData.email);
  if (existingUser) {
    const error = new Error("Email already exists") as Error & { code: string };
    error.code = "EMAIL_EXISTS";
    throw error;
  }

  const passwordHash = await hashPassword(userData.password);
  
  // Get free plan by default
  const freePlan = await storage.getPlan("plan-free");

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

  const user = await storage.createUser(newUser);
  return user;
}

// Login user
export async function loginUser(email: string, password: string): Promise<{ user: User; token: string } | null> {
  const user = await storage.getUserByEmail(email);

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