import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TransactionList from "./TransactionList";
import type { Transaction } from "./types/transaction";

const transactions: Transaction[] = [
  { id: 1, description: "Salary", amount: 5000, type: "income", category: "salary", date: "2026-12-01" },
  { id: 2, description: "Rent", amount: 1200, type: "expense", category: "housing", date: "2026-12-02" },
  { id: 3, description: "Groceries", amount: 150, type: "expense", category: "food", date: "2026-12-03" },
  { id: 4, description: "Cashback", amount: 20, type: "income", category: "food", date: "2026-12-04" },
];

function setup(items = transactions) {
  const onDelete = vi.fn();
  render(<TransactionList transactions={items} onDelete={onDelete} />);
  return { onDelete, user: userEvent.setup() };
}

function shownDescriptions() {
  const [, ...rows] = screen.getAllByRole("row");
  return rows.map((row) => within(row).getAllByRole("cell")[1].textContent);
}

describe("TransactionList", () => {
  it("shows the details of each transaction, with + for income and - for expenses", () => {
    setup();

    const [, salary, rent] = screen.getAllByRole("row");
    expect(within(salary).getByRole("cell", { name: "2026-12-01" })).toBeInTheDocument();
    expect(within(salary).getByRole("cell", { name: "Salary" })).toBeInTheDocument();
    expect(within(salary).getByRole("cell", { name: "salary" })).toBeInTheDocument();
    expect(salary).toHaveTextContent(/Income \+\$/);
    expect(rent).toHaveTextContent(/Expense -\$/);
    expect(shownDescriptions()).toEqual(["Salary", "Rent", "Groceries", "Cashback"]);
  });

  it("shows amounts with two decimals, like the summary", () => {
    setup([{ ...transactions[2], amount: 12.5 }]);

    expect(screen.getByRole("cell", { name: /Expense/ })).toHaveTextContent("-$12.50");
  });

  it("filters by type", async () => {
    const { user } = setup();

    await user.selectOptions(screen.getByLabelText("Type"), "Income");
    expect(shownDescriptions()).toEqual(["Salary", "Cashback"]);

    await user.selectOptions(screen.getByLabelText("Type"), "All Types");
    expect(shownDescriptions()).toHaveLength(4);
  });

  it("filters by category", async () => {
    const { user } = setup();

    await user.selectOptions(screen.getByLabelText("Category"), "food");

    expect(shownDescriptions()).toEqual(["Groceries", "Cashback"]);
  });

  it("applies both filters together", async () => {
    const { user } = setup();

    await user.selectOptions(screen.getByLabelText("Type"), "Expense");
    await user.selectOptions(screen.getByLabelText("Category"), "food");

    expect(shownDescriptions()).toEqual(["Groceries"]);
  });

  it("says there are no transactions yet when the list is empty", () => {
    setup([]);

    expect(screen.getByText("No transactions yet")).toBeVisible();
  });

  it("says nothing matches when the filters hide every transaction", async () => {
    const { user } = setup();

    await user.selectOptions(screen.getByLabelText("Category"), "transport");

    expect(shownDescriptions()).toEqual([]);
    expect(screen.getByText("No transactions match these filters")).toBeVisible();
  });

  it("asks before deleting", async () => {
    const { onDelete, user } = setup();

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));

    expect(screen.getByRole("dialog", { name: 'Delete "Rent" ($1,200.00)?' })).toBeVisible();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("does not delete when the dialog is cancelled", async () => {
    const { onDelete, user } = setup();

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByText(/Delete "Rent"/)).not.toBeInTheDocument());
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("deletes the chosen transaction, announces it and focuses the heading", async () => {
    const { onDelete, user } = setup();

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(2);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Rent deleted")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Transactions" })).toHaveFocus();
  });
});
