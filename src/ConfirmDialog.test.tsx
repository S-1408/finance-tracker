import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDialog from "./ConfirmDialog";

function setup() {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog message="Delete this item?" onConfirm={onConfirm} onCancel={onCancel} />,
    { wrapper: StrictMode },
  );
  return { onConfirm, onCancel, user: userEvent.setup() };
}

// Lets the close event queued by the StrictMode remount arrive.
const waitForRemount = () => new Promise((resolve) => setTimeout(resolve, 10));

describe("ConfirmDialog", () => {
  it("opens a dialog named by its message, with Cancel and Delete buttons", () => {
    setup();

    expect(screen.getByRole("dialog", { name: "Delete this item?" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Delete" })).toBeVisible();
  });

  it("stays open and does not cancel by itself under StrictMode", async () => {
    const { onCancel } = setup();

    await waitForRemount();

    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("only confirms when Delete is clicked", async () => {
    const { onConfirm, onCancel, user } = setup();

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("only cancels when Cancel is clicked", async () => {
    const { onConfirm, onCancel, user } = setup();

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("cancels when the browser closes the dialog, as it does for Esc", async () => {
    const { onConfirm, onCancel } = setup();
    await waitForRemount();

    screen.getByRole<HTMLDialogElement>("dialog").close();

    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
