import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Transaction, Wallet } from "../types";

type WalletContextType = {
  balance: number;
  transactions: Transaction[];
  deposit: (amount: number, description?: string) => Promise<void>;
  withdraw: (amount: number, description?: string) => Promise<boolean>;
  addTransaction: (transaction: Transaction) => Promise<void>;
};

const STORAGE_KEY = "fm_wallet";

type StoredTransaction = Omit<Transaction, "createdAt"> & { createdAt: string };
type StoredWallet = {
  balance: number;
  transactions: StoredTransaction[];
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

function isBrowser() {
  return typeof window !== "undefined";
}

function createEmptyWallet(): Wallet {
  return {
    balance: 0,
    transactions: [],
  };
}

function readStoredWallet(): Wallet {
  if (!isBrowser()) return createEmptyWallet();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyWallet();

    const parsed = JSON.parse(raw) as StoredWallet;
    return {
      balance: Number(parsed.balance) || 0,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions.map((transaction) => ({
            ...transaction,
            createdAt: new Date(transaction.createdAt),
          }))
        : [],
    };
  } catch {
    return createEmptyWallet();
  }
}

function writeStoredWallet(wallet: Wallet) {
  if (!isBrowser()) return;

  const serializable: StoredWallet = {
    balance: wallet.balance,
    transactions: wallet.transactions.map((transaction) => ({
      ...transaction,
      createdAt: transaction.createdAt.toISOString(),
    })),
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
}

function createTransaction(
  type: Transaction["type"],
  amount: number,
  description: string
): Transaction {
  return {
    id: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    amount,
    description,
    createdAt: new Date(),
  };
}

function nextBalance(balance: number, transaction: Transaction) {
  switch (transaction.type) {
    case "deposit":
    case "refund":
      return balance + transaction.amount;
    case "payment":
    case "withdraw":
      return balance - transaction.amount;
    default:
      return balance;
  }
}

type WalletProviderProps = {
  children: ReactNode;
};

export function WalletProvider({ children }: WalletProviderProps) {
  const [wallet, setWallet] = useState<Wallet>(() => readStoredWallet());

  useEffect(() => {
    writeStoredWallet(wallet);
  }, [wallet]);

  const addTransaction = async (transaction: Transaction) => {
    setWallet((current) => ({
      balance: nextBalance(current.balance, transaction),
      transactions: [transaction, ...current.transactions],
    }));
  };

  const deposit = async (amount: number, description = "Nạp tiền vào ví") => {
    const normalizedAmount = Math.max(0, Math.round(amount));
    if (normalizedAmount <= 0) return;

    addTransaction(createTransaction("deposit", normalizedAmount, description));
  };

  const withdraw = async (amount: number, description = "Rút tiền từ ví") => {
    const normalizedAmount = Math.max(0, Math.round(amount));
    if (normalizedAmount <= 0) return false;

    if (normalizedAmount > wallet.balance) return false;

    addTransaction(createTransaction("withdraw", normalizedAmount, description));
    return true;
  };

  return (
    <WalletContext.Provider
      value={{
        balance: wallet.balance,
        transactions: wallet.transactions,
        deposit,
        withdraw,
        addTransaction,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWallet must be used within WalletProvider");
  }

  return ctx;
}

export default WalletContext;