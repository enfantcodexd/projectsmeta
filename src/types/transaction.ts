export type TransactionType = 'income' | 'expense';

export type Transaction = {
  id: string;
  amount: number;
  category: string;
  date: Date | string;
  type: TransactionType;
};

export type NewTransaction = Omit<Transaction, 'id'> & { id?: string };
