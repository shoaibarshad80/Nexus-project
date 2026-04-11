import { Transaction } from '../types';

export const transactions: Transaction[] = [
  { id: 'tx1', type: 'deposit', amount: 50000, senderId: 'external', receiverId: 'i1', status: 'completed', description: 'Initial wallet deposit', createdAt: '2025-03-01T10:00:00Z' },
  { id: 'tx2', type: 'funding', amount: 25000, senderId: 'i1', receiverId: 'e1', status: 'completed', description: 'Seed funding – TechWave AI (tranche 1)', createdAt: '2025-03-15T14:00:00Z' },
  { id: 'tx3', type: 'deposit', amount: 10000, senderId: 'external', receiverId: 'e1', status: 'completed', description: 'Received grant funding', createdAt: '2025-03-20T09:00:00Z' },
  { id: 'tx4', type: 'transfer', amount: 5000, senderId: 'i1', receiverId: 'i2', status: 'completed', description: 'Co-investment split – GreenLife', createdAt: '2025-04-01T11:30:00Z' },
  { id: 'tx5', type: 'withdraw', amount: 8000, senderId: 'e1', receiverId: 'external', status: 'pending', description: 'Operating expenses withdrawal', createdAt: '2025-04-10T08:45:00Z' },
  { id: 'tx6', type: 'funding', amount: 15000, senderId: 'i2', receiverId: 'e2', status: 'completed', description: 'GreenLife Series A – partial', createdAt: '2025-04-05T13:00:00Z' },
  { id: 'tx7', type: 'deposit', amount: 100000, senderId: 'external', receiverId: 'i1', status: 'completed', description: 'LP capital call Q2', createdAt: '2025-04-08T09:00:00Z' },
];

export const walletBalances: Record<string, number> = {
  i1: 120000,
  i2: 85000,
  i3: 200000,
  e1: 32000,
  e2: 18000,
  e3: 9500,
  e4: 5200,
};

export const getTransactionsForUser = (userId: string): Transaction[] =>
  transactions.filter(t => t.senderId === userId || t.receiverId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const getWalletBalance = (userId: string): number =>
  walletBalances[userId] ?? 0;

export const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
  const newTx: Transaction = { ...tx, id: `tx${transactions.length + 1}`, createdAt: new Date().toISOString() };
  transactions.push(newTx);
  if (tx.type !== 'deposit' && walletBalances[tx.senderId] !== undefined) {
    walletBalances[tx.senderId] -= tx.amount;
  }
  if (tx.type !== 'withdraw' && walletBalances[tx.receiverId] !== undefined) {
    walletBalances[tx.receiverId] += tx.amount;
  }
  return newTx;
};
