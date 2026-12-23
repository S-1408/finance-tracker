import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithClient } from "@/test/renderWithClient";
import App from "./App";

// Smoke test: the app shell renders and mounts its features.
// Each feature's behaviour is tested inside that feature, for example
// src/features/transaction/pages/TransactionsPage.test.tsx.
describe("App", () => {
  it("shows the app title and loads the transactions feature", async () => {
    renderWithClient(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Finance Tracker" })).toBeVisible();
    expect(screen.getByText("Track your income and expenses")).toBeVisible();
    expect(await screen.findByRole("heading", { name: "Transactions" })).toBeVisible();
  });
});
