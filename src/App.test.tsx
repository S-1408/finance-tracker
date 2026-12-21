import { describe, expect, it } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

function setup() {
  render(<App />);
  return userEvent.setup();
}

// The form and the filters both have Type and Category fields, so look inside one section.
function section(heading: string) {
  const parent = screen.getByRole("heading", { name: heading }).parentElement;
  if (!parent) throw new Error(`No section for ${heading}`);
  return within(parent);
}

function expectTotals(income: string, expenses: string, balance: string) {
  expect(section("Income").getByText(income)).toBeVisible();
  expect(section("Expenses").getByText(expenses)).toBeVisible();
  expect(section("Balance").getByText(balance)).toBeVisible();
}

async function addTransaction(
  user: ReturnType<typeof userEvent.setup>,
  description: string,
  amount: string,
  type: "Income" | "Expense",
) {
  const form = section("Add Transaction");
  await user.type(form.getByLabelText("Description"), description);
  await user.type(form.getByLabelText("Amount"), amount);
  await user.selectOptions(form.getByLabelText("Type"), type);
  await user.click(form.getByRole("button", { name: "Add" }));
}

describe("App", () => {
  it("shows the sample transactions and their totals", () => {
    setup();

    expect(screen.getAllByRole("button", { name: /^Delete / })).toHaveLength(8);
    expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
  });

  it("adds an income to the list and totals", async () => {
    const user = setup();

    await addTransaction(user, "Bonus", "200", "Income");

    expect(screen.getByRole("cell", { name: "Bonus" })).toBeVisible();
    expectTotals("$6,000.00", "$1,570.00", "$4,430.00");
  });

  it("adds an expense to the list and totals", async () => {
    const user = setup();

    await addTransaction(user, "Coffee", "4.50", "Expense");

    expect(screen.getByRole("cell", { name: "Coffee" })).toBeVisible();
    expectTotals("$5,800.00", "$1,574.50", "$4,225.50");
  });

  it("removes a deleted transaction from the list and totals", async () => {
    const user = setup();

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(screen.queryByRole("cell", { name: "Rent" })).not.toBeInTheDocument();
    expectTotals("$5,800.00", "$370.00", "$5,430.00");
  });

  it("keeps the transaction and totals when deleting is cancelled", async () => {
    const user = setup();

    await user.click(screen.getByRole("button", { name: "Delete Rent" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByText(/Delete "Rent"/)).not.toBeInTheDocument());
    expect(screen.getByRole("cell", { name: "Rent" })).toBeVisible();
    expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
  });

  it("keeps the totals for all transactions when the list is filtered", async () => {
    const user = setup();

    await user.selectOptions(section("Transactions").getByLabelText("Category"), "food");

    expect(screen.getAllByRole("button", { name: /^Delete / })).toHaveLength(2);
    expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
  });

  it("shows the empty message and zero totals when everything is deleted", async () => {
    const user = setup();

    for (const { name } of screen
      .getAllByRole("button", { name: /^Delete / })
      .map((button) => ({ name: button.getAttribute("aria-label") ?? "" }))) {
      await user.click(screen.getByRole("button", { name }));
      await user.click(screen.getByRole("button", { name: "Delete" }));
    }

    expect(screen.getByText("No transactions yet")).toBeVisible();
    expectTotals("$0.00", "$0.00", "$0.00");
  });
});
