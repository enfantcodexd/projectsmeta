import type { NewTransaction, Transaction, TransactionType } from '../types/transaction';
import { getDatabase } from './database';

type TransactionRow = {
  id: string;
  amount: number;
  category: string;
  date: string;
  type: string;
};

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function toIsoDate(date: Date | string): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  return value.toISOString();
}

function mapRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    amount: row.amount,
    category: row.category,
    date: row.date,
    type: row.type as TransactionType,
  };
}

export async function addTransaction(
  input: NewTransaction,
): Promise<Transaction> {
  const db = await getDatabase();
  const date = toIsoDate(input.date);
  const transaction: Transaction = {
    id: input.id ?? createId(),
    amount: input.amount,
    category: input.category,
    date,
    type: input.type,
  };

  await db.runAsync(
    `INSERT INTO transactions (id, amount, category, date, type)
     VALUES (?, ?, ?, ?, ?)`,
    transaction.id,
    transaction.amount,
    transaction.category,
    date,
    transaction.type,
  );

  return transaction;
}

export async function getTransactions(): Promise<Transaction[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TransactionRow>(
    `SELECT id, amount, category, date, type
     FROM transactions
     ORDER BY date DESC`,
  );

  return rows.map(mapRow);
}

export async function deleteTransaction(id: string): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'DELETE FROM transactions WHERE id = ?',
    id,
  );

  return result.changes > 0;
}
