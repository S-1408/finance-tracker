import type { Category } from '@/features/transaction/constants/categories';

export type TransactionType = "income" | "expense";
export type NewTransaction = Omit<Transaction, "id">;
export type Transaction = {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
};
