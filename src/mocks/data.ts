import type { NewTransaction, Transaction } from '@/features/transaction';
// data (moved from App.tsx)

const sampleTransactions: Transaction[] = [
  {
    id: 1,
    description: "Salary",
    amount: 5000,
    type: "income",
    category: "salary",
    date: "2025-01-01",
  },
  {
    id: 2,
    description: "Rent",
    amount: 1200,
    type: "expense",
    category: "housing",
    date: "2025-01-02",
  },
  {
    id: 3,
    description: "Groceries",
    amount: 150,
    type: "expense",
    category: "food",
    date: "2025-01-03",
  },
  {
    id: 4,
    description: "Freelance Work",
    amount: 800,
    type: "income",
    category: "salary",
    date: "2025-01-05",
  },
  {
    id: 5,
    description: "Electric Bill",
    amount: 95,
    type: "expense",
    category: "utilities",
    date: "2025-01-06",
  },
  {
    id: 6,
    description: "Dinner Out",
    amount: 65,
    type: "expense",
    category: "food",
    date: "2025-01-07",
  },
  {
    id: 7,
    description: "Gas",
    amount: 45,
    type: "expense",
    category: "transport",
    date: "2025-01-08",
  },
  {
    id: 8,
    description: "Netflix",
    amount: 15,
    type: "expense",
    category: "entertainment",
    date: "2025-01-10",
  },
];
let transactions = [...sampleTransactions];
let nextId = sampleTransactions.length + 1;
export function getAll() {
  return transactions;
}
export function add(data: NewTransaction) {
  const created: Transaction = { ...data, id: nextId++ };
  transactions = [...transactions, created];
  return created;
}

export function remove(id: number) {
  const exists = transactions.some((t) => t.id === id);
  if (exists) {
    transactions = transactions.filter((t) => t.id !== id);
  }
  return exists;
}
export function resetData() {
  transactions = [...sampleTransactions];
  nextId = sampleTransactions.length + 1;
}
