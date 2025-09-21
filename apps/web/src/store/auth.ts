import { create } from "zustand";
import { authClient } from "@/lib/auth-client";

interface User {
  id: string;
  name?: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface Session {
  user: User;
  session: {
    id: string;
    expiresAt: Date;
    token: string;
    ipAddress?: string | null;
    userAgent?: string | null;
  };
}

interface AuthState {
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  checkSession: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  isLoading: true,
  isAuthenticated: false,
  user: null,

  setSession: (session) => {
    set({
      session,
      isAuthenticated: !!session,
      user: session?.user || null,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),

  checkSession: async () => {
    try {
      set({ isLoading: true });
      const { data: session } = await authClient.getSession();
      get().setSession(session);
    } catch (error) {
      console.error("Failed to check session:", error);
      get().setSession(null);
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authClient.signOut();
      get().setSession(null);
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  },
}));
