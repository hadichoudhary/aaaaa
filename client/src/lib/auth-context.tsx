import { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { auth } from "./api";

interface User {
  id: string;
  username: string;
  email: string;
  name: string | null;
  credits: number;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string, name?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await auth.me();
      setUser(response.data.user);
    } catch (error) {
      // Token is invalid, clear it
      localStorage.removeItem("auth_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await auth.login({ email, password });
      const { token, user: userData } = response.data;
      
      localStorage.setItem("auth_token", token);
      setUser(userData);
      
      toast({
        title: "Welcome back!",
        description: `Logged in as ${userData.username}`,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || "Login failed";
      toast({
        title: "Login failed",
        description: message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const signup = async (email: string, password: string, username: string, name?: string) => {
    try {
      const response = await auth.signup({ email, password, username, name });
      const { token, user: userData } = response.data;
      
      localStorage.setItem("auth_token", token);
      setUser(userData);
      
      toast({
        title: "Account created!",
        description: `Welcome ${userData.username}! You received 1,000 free credits.`,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || "Signup failed";
      toast({
        title: "Signup failed",
        description: message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    setUser(null);
    toast({
      title: "Logged out",
      description: "Come back soon!",
    });
  };

  const refreshUser = async () => {
    try {
      const response = await auth.me();
      setUser(response.data.user);
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
