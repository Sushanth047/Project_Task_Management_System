import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import LoginForm from "../components/auth/LoginForm";

describe("LoginForm", () => {
  it("renders form with inputs and button", () => {
    render(<LoginForm onSubmit={vi.fn()} loading={false} />);

    expect(screen.getByPlaceholderText("Username")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  it("updates input values on change", () => {
    render(<LoginForm onSubmit={vi.fn()} loading={false} />);
    
    const usernameInput = screen.getByPlaceholderText("Username");
    const passwordInput = screen.getByPlaceholderText("Password");

    fireEvent.change(usernameInput, { target: { value: "user1" } });
    fireEvent.change(passwordInput, { target: { value: "pass123" } });

    expect(usernameInput.value).toBe("user1");
    expect(passwordInput.value).toBe("pass123");
  });

  it("calls onSubmit with username and password when submitted", () => {
    const mockSubmit = vi.fn();
    render(<LoginForm onSubmit={mockSubmit} loading={false} />);
    
    fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: "user1" } });
    fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "pass123" } });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(mockSubmit).toHaveBeenCalledWith({ username: "user1", password: "pass123" });
    expect(mockSubmit).toHaveBeenCalledTimes(1);
  });

  it("disables button when loading", () => {
    render(<LoginForm onSubmit={vi.fn()} loading={true} />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
