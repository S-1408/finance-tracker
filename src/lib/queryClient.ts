// React Query defaults

import { QueryClient } from "@tanstack/react-query";
import { getErrorStatus } from "./apiClient";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        const status = getErrorStatus(error);
        const isClientError = status !== undefined && status < 500;
        return !isClientError && failureCount < 2;
      },
    },
  },
});

// - staleTime: data counts as fresh for one minute, which avoids repeat requests.
// - retry: network and server errors are retried twice. A 400 or 404 isn't, because it would fail again.