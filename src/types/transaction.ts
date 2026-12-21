export type TransactionType = "income" | "expense";

export type Transaction = {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
};
