import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: "USER" | "ADMIN";
  language?: string;
  timezone?: string;
  currency?: string;
  defaultRisk?: string;
  defaultBalance?: string;
  tradingStyle?: string;
  planId?: string | null;
  planStartDate?: string | Date | null;
  planExpiresAt?: string | Date | null;
  requestsUsed?: number;
  cycleStartDate?: string | Date | null;
  isFirstLogin?: boolean;
  createdAt?: string | Date;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  incrementRequestCount: () => void;
  canAnalyze: () => boolean;
  pendingFirstLoginTour: boolean;
  setPendingFirstLoginTour: (pending: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingFirstLoginTour, setPendingFirstLoginTour] = useState(false);

  useEffect(() => {
    // Check for saved auth in localStorage
    const savedAuth = localStorage.getItem("screenTrade:auth");
    if (savedAuth) {
      try {
        const authData = JSON.parse(savedAuth);
        setUser(authData.user);
      } catch (error) {
        localStorage.removeItem("screenTrade:auth");
        localStorage.removeItem("screenTrade:user"); // Clean old format
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/login", { email, password });
      const data = await response.json();
      
      setUser(data.user);
      // Save both user and token
      const authData = {
        user: data.user,
        token: data.token
      };
      localStorage.setItem("screenTrade:auth", JSON.stringify(authData));
      // Remove old format
      localStorage.removeItem("screenTrade:user");

      // Trigger first login tour if it's the user's first login
      if (data.isFirstLogin && data.user?.id) {
        // Use custom event to trigger the tour without circular dependency
        setTimeout(() => {
          const event = new CustomEvent('startFirstLoginTour', {
            detail: { userId: data.user.id }
          });
          window.dispatchEvent(event);
        }, 1000);
      }
    } catch (error) {
      throw new Error("Invalid credentials");
    }
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/register", { name, email, phone, password });
      const data = await response.json();
      
      // After registration, automatically login to get token
      await login(email, password);
    } catch (error: any) {
      // Re-throw the original error message from the server
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("screenTrade:auth");
    localStorage.removeItem("screenTrade:user"); // Clean old format
    localStorage.removeItem("screenTrade:lastRoute"); // Clear saved route
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) throw new Error("No user logged in");
    
    try {
      const response = await apiRequest("PATCH", `/api/user/${user.id}`, updates);
      const updatedUser = await response.json();
      
      setUser(updatedUser);
      
      // Update auth data with new user info, keeping the token
      const savedAuth = localStorage.getItem("screenTrade:auth");
      if (savedAuth) {
        const authData = JSON.parse(savedAuth);
        authData.user = updatedUser;
        localStorage.setItem("screenTrade:auth", JSON.stringify(authData));
      }
    } catch (error) {
      throw new Error("Failed to update user");
    }
  };

  const refreshUser = async () => {
    if (!user) return;
    
    try {
      const response = await apiRequest("GET", `/api/user/${user.id}`);
      const updatedUser = await response.json();
      
      setUser(updatedUser);
      // Update localStorage
      const savedAuth = localStorage.getItem("screenTrade:auth");
      if (savedAuth) {
        const authData = JSON.parse(savedAuth);
        authData.user = updatedUser;
        localStorage.setItem("screenTrade:auth", JSON.stringify(authData));
      }
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  // Function to increment request count locally (for instant UI feedback)
  const incrementRequestCount = () => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      requestsUsed: (user.requestsUsed || 0) + 1
    };
    
    setUser(updatedUser);
    
    // Update localStorage
    const savedAuth = localStorage.getItem("screenTrade:auth");
    if (savedAuth) {
      const authData = JSON.parse(savedAuth);
      authData.user = updatedUser;
      localStorage.setItem("screenTrade:auth", JSON.stringify(authData));
    }
    
    // Sync with backend after a short delay to ensure the backend has processed the request
    setTimeout(() => {
      refreshUser();
    }, 1000);
  };

  // Function to check if user can analyze more charts
  const canAnalyze = () => {
    if (!user) return false;
    
    // Free users have a limit of 2 analyses per month
    if (!user.planId) {
      const currentCount = user.requestsUsed || 0;
      return currentCount < 2;
    }
    
    // Paid users - check their plan limits (implement when plans are added)
    return true;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
    incrementRequestCount,
    canAnalyze,
    pendingFirstLoginTour,
    setPendingFirstLoginTour
  };

  return (
    <AuthContext.Provider value={value}>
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
