export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): boolean {
  return password.length >= 6;
}

export function validateName(name: string): boolean {
  return name.trim().length >= 2;
}

export function hashPassword(password: string): string {
  // In a real application, use proper password hashing like bcrypt
  // This is just for demo purposes
  return btoa(password);
}

export function verifyPassword(password: string, hashedPassword: string): boolean {
  // In a real application, use proper password verification
  // This is just for demo purposes  
  return btoa(password) === hashedPassword;
}

export function generateSessionToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function isAuthenticated(token: string | null): boolean {
  return !!token;
}

export const AUTH_STORAGE_KEY = "screenTrade:auth";
export const USER_STORAGE_KEY = "screenTrade:user";
