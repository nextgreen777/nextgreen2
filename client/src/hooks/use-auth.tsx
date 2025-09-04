import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  email: string;
  name: string;
  language?: string;
  timezone?: string;
  currency?: string;
  defaultRisk?: string;
  defaultBalance?: string;
  tradingStyle?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem("screenTrade:user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        localStorage.removeItem("screenTrade:user");
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/login", { email, password });
      const data = await response.json();
      
      setUser(data.user);
      localStorage.setItem("screenTrade:user", JSON.stringify(data.user));
    } catch (error) {
      throw new Error("Invalid credentials");
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/register", { name, email, password });
      const data = await response.json();
      
      setUser(data.user);
      localStorage.setItem("screenTrade:user", JSON.stringify(data.user));
    } catch (error) {
      throw new Error("Registration failed");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("screenTrade:user");
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) throw new Error("No user logged in");
    
    try {
      const response = await apiRequest("PATCH", `/api/user/${user.id}`, updates);
      const updatedUser = await response.json();
      
      setUser(updatedUser);
      localStorage.setItem("screenTrade:user", JSON.stringify(updatedUser));
    } catch (error) {
      throw new Error("Failed to update user");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
