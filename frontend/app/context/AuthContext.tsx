"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import axios from "axios";
import axiosInstance from "@/libs/axiosinstances";

type User = { id: string; name: string; email: string };
type AuthSnapshot = { accessToken: string | null; authUser: string | null };
type AuthContextType = {
  isLoggedIn: boolean;
  isReady: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  refreshUser: () => Promise<void>;
  updateProfile: (name: string, email: string) => Promise<User>;
  logout: () => void;
};
const AuthContext = createContext<AuthContextType | undefined>(undefined);
const listeners = new Set<() => void>();
function notifyListeners() {
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined")
    window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined")
      window.removeEventListener("storage", listener);
  };
}
function getSnapshot(): string {
  if (typeof window === "undefined")
    return JSON.stringify({ accessToken: null, authUser: null });
  return JSON.stringify({
    accessToken: sessionStorage.getItem("accessToken"),
    authUser: sessionStorage.getItem("authUser"),
  });
}
function getServerSnapshot(): null {
  return null;
}
function storeUser(user: User) {
  sessionStorage.setItem("authUser", JSON.stringify(user));
  notifyListeners();
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const isReady = snapshot !== null;
  let authData: AuthSnapshot = { accessToken: null, authUser: null };
  if (snapshot) {
    try {
      authData = JSON.parse(snapshot);
    } catch {
      /* invalid local session */
    }
  }
  const isLoggedIn = Boolean(authData.accessToken);
  let user: User | null = null;
  try {
    user = authData.authUser ? JSON.parse(authData.authUser) : null;
  } catch {
    user = null;
  }

  const logout = () => {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("authUser");
    notifyListeners();
  };
  const refreshUser = async () => {
    const response = await axiosInstance.get("/auth/me");
    const raw = response.data?.data?.user ?? response.data?.user;
    if (!raw)
      throw new Error("User information was not returned by the server.");
    storeUser({ id: raw.id ?? raw._id, name: raw.name, email: raw.email });
  };
  const updateProfile = async (name: string, email: string) => {
    const response = await axiosInstance.patch("/auth/profile", {
      name,
      email,
    });
    const raw = response.data?.data?.user;
    if (!raw) throw new Error("Updated user information was not returned.");
    const updated: User = {
      id: raw.id ?? raw._id,
      name: raw.name,
      email: raw.email,
    };
    storeUser(updated);
    return updated;
  };
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
      });
      const payload = response.data?.data ?? response.data;
      const accessToken = payload?.accessToken;
      const raw = payload?.user;
      if (!response.data?.success || !accessToken || !raw) return false;
      sessionStorage.setItem("accessToken", accessToken);
      storeUser({ id: raw.id ?? raw._id, name: raw.name, email: raw.email });
      return true;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  // Validate the stored token and refresh the profile whenever the app is opened.
  useEffect(() => {
    if (!isReady || !isLoggedIn) return;
    void refreshUser().catch((error) => {
      console.error("Session validation failed:", error);
      if (axios.isAxiosError(error) && error.response?.status === 401) logout();
    });
    // Run once after the browser session is restored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        isReady,
        user,
        login,
        refreshUser,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
