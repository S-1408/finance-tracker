export const categories = ["food", "housing", "utilities", "transport", "entertainment", "salary", "other"] as const;

export type Category = (typeof categories)[number];
