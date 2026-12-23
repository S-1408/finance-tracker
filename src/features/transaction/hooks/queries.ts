import { queryOptions, useQuery } from "@tanstack/react-query";
import { getTransactions } from "@/features/transaction/services/transactionService";
import { transactionKeys } from "./keys";

// queryOptions() defines the query once. Any component, prefetch or test can reuse it.
export function transactionsQuery() {
  return queryOptions({
    queryKey: transactionKeys.list(),
    queryFn: ({ signal }) => getTransactions(signal),
  });
}

export function useTransactions() {
  return useQuery(transactionsQuery());
}
