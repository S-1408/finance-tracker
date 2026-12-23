import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorStatus } from "@/lib/apiClient";
import {
  createTransaction,
  deleteTransaction,
} from "@/features/transaction/services/transactionService";
import { transactionKeys } from "./keys";

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTransaction,
    // onSettled runs after success or failure: either way the server may have changed.
    // Returning the promise keeps the mutation pending until the list is fresh.
    onSettled: () => queryClient.invalidateQueries({ queryKey: transactionKeys.all }),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      try {
        await deleteTransaction(id);
      } catch (error) {
        // 404: it was already deleted, for example in another tab. That is what the user wanted.
        if (getErrorStatus(error) !== 404) throw error;
      }
    },
    // onSettled runs after success or failure, so a stale row is never left on screen.
    // Returning the promise keeps the mutation pending until the list is fresh.
    onSettled: () => queryClient.invalidateQueries({ queryKey: transactionKeys.all }),
  });
}
