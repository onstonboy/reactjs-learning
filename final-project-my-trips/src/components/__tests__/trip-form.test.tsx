import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TripForm } from "../trip-form";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

const createTripActionMock = vi.fn();
vi.mock("@/app/actions/trips", () => ({
  createTripAction: (...args: unknown[]) => createTripActionMock(...args),
  updateTripAction: vi.fn(),
}));

describe("TripForm", () => {
  it("shows validation errors when required fields are empty", async () => {
    const user = userEvent.setup();
    render(<TripForm mode="create" />);

    await user.click(screen.getByRole("button", { name: /create trip/i }));

    expect(
      await screen.findByText(/booking reference must be 6 letters\/numbers/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/trip title must be at least 3 characters/i),
    ).toBeInTheDocument();
  });

  it("disables submit button while server action is pending", async () => {
    const user = userEvent.setup();

    let resolveAction: (value: { ok: boolean; message: string; tripId?: string }) => void;
    createTripActionMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAction = resolve;
        }),
    );

    render(<TripForm mode="create" />);

    await user.type(screen.getByLabelText(/booking reference/i), "ABC123");
    await user.type(screen.getByLabelText(/trip title/i), "Tokyo Getaway");
    await user.type(screen.getByLabelText(/destination airport code/i), "NRT");
    await user.type(screen.getByLabelText(/destination city/i), "Tokyo");
    const flightInput = screen.getByLabelText(/flight number/i);
    await user.clear(flightInput);
    await user.type(flightInput, "SQ 638");

    await user.click(screen.getByRole("button", { name: /create trip/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /creating trip/i }),
      ).toBeDisabled();
    });

    resolveAction!({ ok: true, message: "Created", tripId: "trip-99" });
  });
});
