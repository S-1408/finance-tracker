export const categories = ["food", "housing", "utilities", "transport", "entertainment", "salary", "other"] as const;
// as const tells TypeScript that these exact values are fixed and read-only.
export type Category = (typeof categories)[number];
