"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export interface CustomerUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  email_verified: boolean;
  status: string;
  billing_address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  saved_plans?: string[];
  created_at?: string;
}

export interface CustomerAuthContextType {
  customer: CustomerUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<CustomerUser | null>;
  logout: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextType>({
  customer: null,
  isLoading: true,
  isAuthenticated: false,
  refreshUser: async () => null,
  logout: async () => {},
});

export const CUSTOMER_AUTH_EVENT = "bombshelters_customer_auth_changed";
const STORAGE_KEY = "bombshelter_customer_user";

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  // Server-safe defaults; the cached user is read in an effect after hydration.
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  const fetchSession = useCallback(async (): Promise<CustomerUser | null> => {
    try {
      const res = await fetch("/api/customer/auth/me", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setCustomer(data.user);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
          } catch {}
          return data.user;
        }
      }
      if (res.status === 401) {
        setCustomer(null);
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {}
        return null;
      }
      // Transient failure (e.g. 500): keep whatever session state we already have.
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        return cached ? (JSON.parse(cached) as CustomerUser) : null;
      } catch {
        return null;
      }
    } catch {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          setCustomer(parsed);
          return parsed;
        }
      } catch {}
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setCustomer(JSON.parse(stored));
    } catch {}
    fetchSession();

    const handleAuthEvent = () => {
      fetchSession();
    };

    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        try {
          const updated = e.newValue ? JSON.parse(e.newValue) : null;
          setCustomer(updated);
        } catch {
          setCustomer(null);
        }
      }
    };

    window.addEventListener(CUSTOMER_AUTH_EVENT, handleAuthEvent);
    window.addEventListener("storage", handleStorageEvent);

    const handleFocus = () => {
      fetchSession();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener(CUSTOMER_AUTH_EVENT, handleAuthEvent);
      window.removeEventListener("storage", handleStorageEvent);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchSession]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/customer/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Logout request error:", err);
    } finally {
      setCustomer(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      notifyCustomerAuthChanged();
      router.push("/account/login");
    }
  }, [router]);

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isLoading,
        isAuthenticated: !!customer,
        refreshUser: fetchSession,
        logout,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function notifyCustomerAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CUSTOMER_AUTH_EVENT));
  }
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);
  if (!context) {
    throw new Error("useCustomerAuth must be used within a CustomerAuthProvider");
  }
  return context;
}
