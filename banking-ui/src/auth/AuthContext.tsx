import React, { createContext, useContext, useState } from "react";
import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  loginAsCustomer: (username: string) => void;
  loginAsAdmin: () => void;
  logout: () => void;
  setCustomerCard: (cardNumber: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const loginAsCustomer = (username: string) => {
    setUser({ role: "customer", username });
  };

  const loginAsAdmin = () => {
    setUser({ role: "superadmin", username: "admin" });
  };

  const setCustomerCard = (cardNumber: string) => {
    if (user?.role === "customer") {
      setUser({ ...user, cardNumber });
    }
  };

  const logout = () => setUser(null);

  const value: AuthContextType = {
    user,
    loginAsCustomer,
    loginAsAdmin,
    logout,
    setCustomerCard,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
