export type Role = "customer" | "superadmin";

export interface User {
  role: Role;
  cardNumber?: string;
  username?: string;
}

export interface Card {
  cardNumber: string;
  pinHash?: string;
  balance: number;
}

export interface Transaction {
  id: number;
  cardNumber: string;
  type: "WITHDRAW" | "TOPUP" | "withdraw" | "topup";
  amount: number;
  status: "SUCCESS" | "FAILED";
  message: string | null;
  createdAt: string;
}

export interface TransactionResponse {
  success: boolean;
  message: string;
  balance: number | null;
}
