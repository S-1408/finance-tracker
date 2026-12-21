import type { Category } from "../categories";

export type TransactionType = "income" | "expense";

export type Transaction = {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
};
