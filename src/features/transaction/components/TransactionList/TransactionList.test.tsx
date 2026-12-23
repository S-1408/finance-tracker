import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TransactionList from "./TransactionList";
import type { Transaction } from '@/features/transaction/types/transaction.types';

//  Component tests: normal use, empty data, invalid input, edge values (zero, negative, decimal, large), keyboard and mouse actions, screen-reader announcements and focus.
const transactions: Transaction[] = [
  { id: 1, description: "Salary", amount: 5000, type: "income", category: "salary", date: "2026-12-01" },
  { id: 2, description: "Rent", amount: 1200, type: "expense", category: "housing", date: "2026-12-02" },
  { id: 3, description: "Groceries", amount: 150, type: "expense", category: "food", date: "2026-12-03" },
  { id: 4, description: "Cashback", amount: 20, type: "income", category: "food", date: "2026-12-04" },
];

type OnDelete = (id: number) => Promise<void>;

function setup(items = transactions, onDeleteImplementation: OnDelete = async () => {}) {
  const onDelete = vi.fn(onDeleteImplementation);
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
    expect(await screen.findByText("Rent deleted")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Transactions" })).toHaveFocus(),
    );
  });

  it("stops a second delete of a row that is already being deleted", async () => {
    // Never resolves, so the first delete is still running.
    const { onDelete, user } = setup(transactions, () => new Promise<void>(() => {}));

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    const rentButton = screen.getByRole("button", { name: "Delete Rent" });
    expect(rentButton).toHaveTextContent("Deleting…");
    expect(rentButton).toHaveAttribute("aria-disabled", "true");

    await user.click(rentButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Delete Salary" })).not.toHaveAttribute("aria-disabled");
  });

  it("lets the user try again after a delete fails", async () => {
    const { onDelete, user } = setup(transactions, async () => {
      throw new Error("Server down");
    });

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await expect(onDelete.mock.results[0].value).rejects.toThrow("Server down");

    const rentButton = screen.getByRole("button", { name: "Delete Rent" });
    await waitFor(() => expect(rentButton).not.toHaveAttribute("aria-disabled"));
    expect(rentButton).toHaveTextContent("Delete");
  });

  it("does not announce a deletion that failed", async () => {
    const { onDelete, user } = setup(transactions, async () => {
      throw new Error("Server down");
    });

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await expect(onDelete.mock.results[0].value).rejects.toThrow("Server down");

    expect(screen.queryByText("Rent deleted")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Transactions" })).not.toHaveFocus();
  });
});
