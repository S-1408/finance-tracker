import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Summary from "./Summary";

type Transaction = {
  id: number;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
};

const transactions: Transaction[] = [
  { id: 1, description: "Salary", amount: 5000, type: "income", category: "salary", date: "2026-12-01" },
  { id: 2, description: "Freelance", amount: 10000, type: "income", category: "salary", date: "2026-12-05" },
  { id: 3, description: "Rent", amount: 1200, type: "expense", category: "housing", date: "2026-12-02" },
  { id: 4, description: "Groceries", amount: 300, type: "expense", category: "food", date: "2026-12-03" },
];

function getAmount(heading: string) {
  const card = screen.getByRole("heading", { name: heading }).parentElement;
  return card?.querySelector("p")?.textContent;
}

describe("Summary", () => {
  it("shows the Income, Expenses and Balance headings", () => {
    render(<Summary transactions={transactions} />);

    expect(screen.getByRole("heading", { name: "Income" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Expenses" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Balance" })).toBeInTheDocument();
  });

  it("shows total income as the sum of income transactions only", () => {
    render(<Summary transactions={transactions} />);
    expect(getAmount("Income")).toBe("$15,000.00");
  });

  it("shows total expenses as the sum of expense transactions only", () => {
    render(<Summary transactions={transactions} />);
    expect(getAmount("Expenses")).toBe("$1,500.00");
  });

  it("shows balance as income minus expenses", () => {
    render(<Summary transactions={transactions} />);
    expect(getAmount("Balance")).toBe("$13,500.00");
  });

  it("shows $0 for every total when there are no transactions", () => {
    render(<Summary transactions={[]} />);

    expect(getAmount("Income")).toBe("$0.00");
    expect(getAmount("Expenses")).toBe("$0.00");
    expect(getAmount("Balance")).toBe("$0.00");
  });

  it("shows a negative balance when expenses exceed income", () => {
    render(<Summary transactions={[transactions[2]]} />);
    expect(getAmount("Balance")).toBe("-$1,200.00");
  });

  it("rounds decimal totals to cents", () => {
    const decimals: Transaction[] = [
      { ...transactions[0], id: 10, amount: 0.1 },
      { ...transactions[0], id: 11, amount: 0.2 },
    ];
    render(<Summary transactions={decimals} />);
    expect(getAmount("Income")).toBe("$0.30");
  });

  it("handles large amounts", () => {
    render(<Summary transactions={[{ ...transactions[0], amount: 1000000 }]} />);
    expect(getAmount("Income")).toBe("$1,000,000.00");
  });

  it("does not change totals when a transaction amount is zero", () => {
    render(
      <Summary transactions={[...transactions, { ...transactions[0], id: 5, amount: 0 }]} />
    );

    expect(getAmount("Income")).toBe("$15,000.00");
    expect(getAmount("Expenses")).toBe("$1,500.00");
    expect(getAmount("Balance")).toBe("$13,500.00");
  });
});
