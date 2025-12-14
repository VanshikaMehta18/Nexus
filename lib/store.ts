import { create } from 'zustand';
import type { Transaction } from './ledger';

export type UserRole = 'proposer' | 'counterparty' | 'agent';

interface AppState {
    // Current user role
    currentRole: UserRole;
    setRole: (role: UserRole) => void;

    // Current transaction being viewed
    currentTransaction: Transaction | null;
    setCurrentTransaction: (txn: Transaction | null) => void;

    // All transactions
    transactions: Transaction[];
    setTransactions: (txns: Transaction[]) => void;

    // Platform stats
    totalVolume: number;
    setTotalVolume: (volume: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
    // Current user role
    currentRole: 'proposer',
    setRole: (role) => set({ currentRole: role }),

    // Current transaction
    currentTransaction: null,
    setCurrentTransaction: (txn) => set({ currentTransaction: txn }),

    // All transactions
    transactions: [],
    setTransactions: (txns) => set({ transactions: txns }),

    // Platform stats
    totalVolume: 0,
    setTotalVolume: (volume) => set({ totalVolume: volume }),
}));
