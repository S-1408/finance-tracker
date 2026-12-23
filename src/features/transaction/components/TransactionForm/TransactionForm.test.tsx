import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { NewTransaction, Transaction } from "@/features/transaction";
import TransactionForm from "./TransactionForm";

type OnAdd = (transaction: NewTransaction) => Promise<Transaction>;

// By default the "server" saves the transaction and gives it id 99.
const saved: OnAdd = async (transaction) => ({ ...transaction, id: 99 });

function setup(onAddImplementation: OnAdd = saved) {
  const onAdd = vi.fn(onAddImplementation);
  render(<TransactionForm onAdd={onAdd} />);
  return { onAdd, user: userEvent.setup() };
}

const descriptionInput = () => screen.getByLabelText("Description");
const amountInput = () => screen.getByLabelText("Amount");
const typeSelect = () => screen.getByLabelText("Type");
const categorySelect = () => screen.getByLabelText("Category");
// The label changes to "Adding…" while a save is running.
const addButton = () => screen.getByRole("button", { name: /^Add(ing…)?$/ });

describe("TransactionForm", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("starts empty, with expense and food selected", () => {
    setup();

    expect(descriptionInput()).toHaveValue("");
    expect(amountInput()).toHaveValue(null);
    expect(typeSelect()).toHaveValue("expense");
    expect(categorySelect()).toHaveValue("food");
  });

  it("submits the entered values with a numeric amount and today's date", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T12:00:00Z") });
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Bonus");
    await user.type(amountInput(), "250");
    await user.selectOptions(typeSelect(), "Income");
    await user.selectOptions(categorySelect(), "salary");
    await user.click(addButton());

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith({
      description: "Bonus",
      amount: 250,
      type: "income",
      category: "salary",
      date: "2026-12-21",
    });
  });

  it("submits when Enter is pressed in a field", async () => {
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Coffee");
    await user.type(amountInput(), "4{Enter}");

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["decimal", "12.50", 12.5],
    ["large", "1000000", 1000000],
  ])("accepts a %s amount", async (_name, typed, expected) => {
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Laptop");
    await user.type(amountInput(), typed);
    await user.click(addButton());

    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ amount: expected }));
  });

  it("clears the form and announces the new transaction after submitting", async () => {
    const { user } = setup();

    await user.type(descriptionInput(), "Bonus");
    await user.type(amountInput(), "250");
    await user.selectOptions(typeSelect(), "Income");
    await user.selectOptions(categorySelect(), "salary");
    await user.click(addButton());

    expect(await screen.findByText("Bonus added")).toBeInTheDocument();
    expect(descriptionInput()).toHaveValue("");
    expect(amountInput()).toHaveValue(null);
    expect(typeSelect()).toHaveValue("expense");
    expect(categorySelect()).toHaveValue("food");
  });

  it("keeps the values and announces nothing when saving fails", async () => {
    const { onAdd, user } = setup(async () => {
      throw new Error("Server down");
    });

    await user.type(descriptionInput(), "Bonus");
    await user.type(amountInput(), "250");
    await user.selectOptions(typeSelect(), "Income");
    await user.click(addButton());
    await expect(onAdd.mock.results[0].value).rejects.toThrow("Server down");

    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(descriptionInput()).toHaveValue("Bonus");
    expect(amountInput()).toHaveValue(250);
    expect(typeSelect()).toHaveValue("income");
  });

  it("sends only one request when Add is clicked again while saving", async () => {
    // Never resolves, so the first save is still running.
    const { onAdd, user } = setup(() => new Promise<Transaction>(() => {}));

    await user.type(descriptionInput(), "Coffee");
    await user.type(amountInput(), "4");
    await user.click(addButton());
    await user.click(addButton());

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("shows that it is saving and doesn't let typing be lost", async () => {
    const { user } = setup(() => new Promise<Transaction>(() => {}));

    await user.type(descriptionInput(), "Coffee");
    await user.type(amountInput(), "4");
    await user.click(addButton());

    expect(addButton()).toHaveTextContent("Adding…");
    expect(addButton()).toHaveAttribute("aria-disabled", "true");
    await user.type(descriptionInput(), " and cake");
    expect(descriptionInput()).toHaveValue("Coffee");
    expect(typeSelect()).toBeDisabled();
  });

  it("lets the user edit and try again after saving fails", async () => {
    const { user } = setup(async () => {
      throw new Error("Server down");
    });

    await user.type(descriptionInput(), "Coffee");
    await user.type(amountInput(), "4");
    await user.click(addButton());

    expect(await screen.findByRole("button", { name: "Add" })).not.toHaveAttribute("aria-disabled");
    await user.type(descriptionInput(), " and cake");
    expect(descriptionInput()).toHaveValue("Coffee and cake");
  });

  it("does not submit without a description", async () => {
    const { onAdd, user } = setup();

    await user.type(amountInput(), "10");
    await user.click(addButton());

    expect(onAdd).not.toHaveBeenCalled();
    expect(amountInput()).toHaveValue(10);
  });

  it("does not submit without an amount", async () => {
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Coffee");
    await user.click(addButton());

    expect(onAdd).not.toHaveBeenCalled();
    expect(descriptionInput()).toHaveValue("Coffee");
  });

  it("does not submit a description made only of spaces", async () => {
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "   ");
    await user.type(amountInput(), "10");
    await user.click(addButton());

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("does not submit a zero amount", async () => {
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Coffee");
    await user.type(amountInput(), "0");
    await user.click(addButton());

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("does not submit a negative amount", async () => {
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Coffee");
    await user.type(amountInput(), "-5");
    await user.click(addButton());

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("uses the local date just after midnight in India", async () => {
    vi.stubEnv("TZ", "Asia/Kolkata");
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T00:30:00+05:30") });
    const { onAdd, user } = setup();

    await user.type(descriptionInput(), "Taxi");
    await user.type(amountInput(), "10");
    await user.click(addButton());

    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ date: "2026-12-21" }));
  });
});
