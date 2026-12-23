// getTransactions, createTransaction, deleteTransaction

import { apiClient } from '@/lib/apiClient';
import type { NewTransaction, Transaction } from '@/features/transaction/types/transaction.types';

export async function getTransactions(signal?: AbortSignal) {
  const { data } = await apiClient.get<Transaction[]>("/transactions", {
    signal,
  });
  // Without an API, a dev server answers with index.html instead of an error.
  // Fail here, so the page shows its load error instead of crashing.
  if (!Array.isArray(data)) {
    throw new Error("The server sent an unexpected response");
  }
  return data;
}

export async function createTransaction(transaction: NewTransaction) {
  const { data } = await apiClient.post<Transaction>(
    "/transactions",
    transaction,
  );
  return data;
}
export async function deleteTransaction(id: number): Promise<void> {
  await apiClient.delete(`/transactions/${id}`);
}
