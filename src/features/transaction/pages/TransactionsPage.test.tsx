import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { remove } from "@/mocks/data";
import { server } from "@/mocks/server";
import { renderWithClient } from "@/test/renderWithClient";
import TransactionsPage from "./TransactionsPage";

const serverDown = () => HttpResponse.json({ message: "Server down" }, { status: 500 });

// Renders the app and waits until the transactions have loaded.
async function setup() {
  const user = userEvent.setup();
  const result = renderWithClient(<TransactionsPage />);
  await screen.findByRole("heading", { name: "Transactions" });
  return { user, ...result };
}

// The form and the filters both have Type and Category fields, so look inside one section.
function section(heading: string) {
  const parent = screen.getByRole("heading", { name: heading }).parentElement;
  if (!parent) throw new Error(`No section for ${heading}`);
  return within(parent);
}

// Waits, because totals change only after the list has been fetched again.
async function expectTotals(income: string, expenses: string, balance: string) {
  await waitFor(() => {
    expect(section("Income").getByText(income)).toBeVisible();
    expect(section("Expenses").getByText(expenses)).toBeVisible();
    expect(section("Balance").getByText(balance)).toBeVisible();
  });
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

async function deleteTransaction(user: ReturnType<typeof userEvent.setup>, description: string) {
  await user.click(screen.getByRole("button", { name: `Delete ${description}` }));
  await user.click(screen.getByRole("button", { name: "Delete" }));
}

// Integration tests: the real page, hooks, service, axios client and React Query cache,
// with MSW answering as the server. Only the network is fake.
describe("TransactionsPage", () => {
  describe("loading", () => {
    it("shows a loading message, then the sample transactions and their totals", async () => {
      renderWithClient(<TransactionsPage />);

      expect(screen.getByText("Loading transactions…")).toBeVisible();

      expect(await screen.findByRole("cell", { name: "Salary" })).toBeVisible();
      expect(screen.queryByText("Loading transactions…")).not.toBeInTheDocument();
      expect(screen.getAllByRole("button", { name: /^Delete / })).toHaveLength(8);
      await expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
    });

    it("shows the server's error when the first load fails, and loads on Try again", async () => {
      server.use(http.get("*/api/transactions", serverDown));
      const user = userEvent.setup();
      renderWithClient(<TransactionsPage />);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Couldn't load your transactions. Server down",
      );
      expect(screen.queryByRole("heading", { name: "Transactions" })).not.toBeInTheDocument();

      server.resetHandlers();
      await user.click(screen.getByRole("button", { name: "Try again" }));

      expect(await screen.findByRole("cell", { name: "Salary" })).toBeVisible();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("explains when the server can't be reached", async () => {
      server.use(http.get("*/api/transactions", () => HttpResponse.error()));
      renderWithClient(<TransactionsPage />);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Cannot reach the server. Please try again.",
      );
    });

    it("shows the load error instead of crashing when the response isn't a list", async () => {
      // What a dev server without an API sends back: its index.html, with status 200.
      server.use(
        http.get("*/api/transactions", () =>
          HttpResponse.text("<!doctype html><html></html>", {
            headers: { "Content-Type": "text/html" },
          }),
        ),
      );
      renderWithClient(<TransactionsPage />);

      expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load your transactions.");
      expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
    });

    it("keeps showing the data when a background refresh fails", async () => {
      const { queryClient } = await setup();

      server.use(http.get("*/api/transactions", serverDown));
      await queryClient.invalidateQueries();

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Couldn't refresh your transactions, so they may be out of date.",
      );
      expect(screen.getByRole("cell", { name: "Salary" })).toBeVisible();
      await expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
    });
  });

  describe("adding", () => {
    it("adds an income to the list and totals", async () => {
      const { user } = await setup();

      await addTransaction(user, "Bonus", "200", "Income");

      expect(await screen.findByRole("cell", { name: "Bonus" })).toBeVisible();
      await expectTotals("$6,000.00", "$1,570.00", "$4,430.00");
    });

    it("adds an expense to the list and totals", async () => {
      const { user } = await setup();

      await addTransaction(user, "Coffee", "4.50", "Expense");

      expect(await screen.findByRole("cell", { name: "Coffee" })).toBeVisible();
      await expectTotals("$5,800.00", "$1,574.50", "$4,225.50");
    });

    it("shows the error and keeps the form values when adding fails", async () => {
      server.use(http.post("*/api/transactions", serverDown));
      const { user } = await setup();

      await addTransaction(user, "Bonus", "200", "Income");

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Couldn't add the transaction. Server down",
      );
      const form = section("Add Transaction");
      expect(form.getByLabelText("Description")).toHaveValue("Bonus");
      expect(form.getByLabelText("Amount")).toHaveValue(200);
      expect(screen.queryByRole("cell", { name: "Bonus" })).not.toBeInTheDocument();
      await expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
    });

    it("clears the add error when the next attempt succeeds", async () => {
      server.use(http.post("*/api/transactions", serverDown));
      const { user } = await setup();
      await addTransaction(user, "Bonus", "200", "Income");
      await screen.findByRole("alert");

      server.resetHandlers();
      await user.click(section("Add Transaction").getByRole("button", { name: "Add" }));

      expect(await screen.findByRole("cell", { name: "Bonus" })).toBeVisible();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("deleting", () => {
    it("removes a deleted transaction from the list and totals", async () => {
      const { user } = await setup();

      await deleteTransaction(user, "Rent");

      await waitFor(() =>
        expect(screen.queryByRole("cell", { name: "Rent" })).not.toBeInTheDocument(),
      );
      await expectTotals("$5,800.00", "$370.00", "$5,430.00");
    });

    it("keeps the transaction and totals when deleting is cancelled", async () => {
      const { user } = await setup();

      await user.click(screen.getByRole("button", { name: "Delete Rent" }));
      await user.click(screen.getByRole("button", { name: "Cancel" }));

      await waitFor(() => expect(screen.queryByText(/Delete "Rent"/)).not.toBeInTheDocument());
      expect(screen.getByRole("cell", { name: "Rent" })).toBeVisible();
      await expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
    });

    it("shows the error and keeps the row when deleting fails", async () => {
      server.use(http.delete("*/api/transactions/:id", serverDown));
      const { user } = await setup();

      await deleteTransaction(user, "Rent");

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Couldn't delete the transaction. Server down",
      );
      expect(screen.getByRole("cell", { name: "Rent" })).toBeVisible();
      expect(screen.queryByText("Rent deleted")).not.toBeInTheDocument();
    });

    it("removes a row that was already deleted elsewhere, without an error", async () => {
      const { user } = await setup();
      // Deleted on the server, for example in another tab. This screen still shows it.
      remove(2);

      await deleteTransaction(user, "Rent");

      await waitFor(() =>
        expect(screen.queryByRole("cell", { name: "Rent" })).not.toBeInTheDocument(),
      );
      expect(screen.getByText("Rent deleted")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows the empty message and zero totals when everything is deleted", async () => {
      const { user } = await setup();
      const descriptions = screen
        .getAllByRole("button", { name: /^Delete / })
        .map((button) => (button.getAttribute("aria-label") ?? "").replace("Delete ", ""));

      for (const description of descriptions) {
        await deleteTransaction(user, description);
      }

      expect(await screen.findByText("No transactions yet", {}, { timeout: 3000 })).toBeVisible();
      await expectTotals("$0.00", "$0.00", "$0.00");
    });
  });

  it("keeps the totals for all transactions when the list is filtered", async () => {
    const { user } = await setup();

    await user.selectOptions(section("Transactions").getByLabelText("Category"), "food");

    expect(screen.getAllByRole("button", { name: /^Delete / })).toHaveLength(2);
    await expectTotals("$5,800.00", "$1,570.00", "$4,230.00");
  });
});
