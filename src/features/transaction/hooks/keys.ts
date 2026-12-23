// One place for every transaction query key, so invalidation can't miss one.
// Keys go from general to specific. `as const` keeps the exact values and makes the arrays read-only.
export const transactionKeys = {
  all: ["transactions"] as const,
  list: () => [...transactionKeys.all, "list"] as const,
};
