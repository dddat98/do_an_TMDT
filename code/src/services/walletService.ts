import axios from "axios";
import type { Transaction, Wallet } from "../types";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type BackendWalletTransaction = {
  id: number;
  walletId: number;
  type: "topup" | "payment" | "refund" | "withdrawal";
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  referenceId: string;
  status: "pending" | "completed" | "failed";
  createdAt: string;
};

type BackendWallet = {
  id: number;
  userId: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
  transactions?: BackendWalletTransaction[];
};

function mapTransaction(transaction: BackendWalletTransaction): Transaction {
  return {
    id: String(transaction.referenceId || transaction.id),
    type: transaction.type === "withdrawal" ? "withdraw" : transaction.type,
    amount: Number(transaction.amount),
    description: transaction.description,
    createdAt: new Date(transaction.createdAt),
  };
}

function mapWallet(wallet: BackendWallet): Wallet {
  return {
    balance: Number(wallet.balance) || 0,
    transactions: Array.isArray(wallet.transactions)
      ? wallet.transactions.map(mapTransaction)
      : [],
  };
}

async function getWallet(): Promise<Wallet> {
  const response = await API.get("/wallet/me", { headers: getAuthHeaders() });
  return mapWallet(response.data.data ?? response.data);
}

async function getTransactions(): Promise<Transaction[]> {
  const response = await API.get("/wallet/transactions", { headers: getAuthHeaders() });
  const payload = response.data.data ?? response.data;
  return Array.isArray(payload) ? payload.map(mapTransaction) : [];
}

async function topUp(amount: number, description?: string): Promise<Wallet> {
  const response = await API.post(
    "/wallet/topup",
    { amount, description },
    { headers: getAuthHeaders() },
  );
  return mapWallet(response.data.data ?? response.data);
}

async function withdraw(amount: number, description?: string): Promise<Wallet> {
  const response = await API.post(
    "/wallet/withdraw",
    { amount, description },
    { headers: getAuthHeaders() },
  );
  return mapWallet(response.data.data ?? response.data);
}

export default {
  getWallet,
  getTransactions,
  topUp,
  withdraw,
};

export { getWallet, getTransactions, topUp, withdraw };
