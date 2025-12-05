import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import RegisterForm from "../components/auth/RegisterForm.jsx";

describe("RegisterForm", () => {
  it("renders form with all inputs and button", () => {
    render(<RegisterForm onSubmit={vi.fn()} />);

    expect(screen.getByPlaceholderText("Username")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("updates input values on change", () => {
    render(<RegisterForm onSubmit={vi.fn()} />);

    const usernameInput = screen.getByPlaceholderText("Username");
    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");

    fireEvent.change(usernameInput, { target: { value: "user1" } });
    fireEvent.change(emailInput, { target: { value: "user1@test.com" } });
    fireEvent.change(passwordInput, { target: { value: "pass123" } });

    expect(usernameInput.value).toBe("user1");
    expect(emailInput.value).toBe("user1@test.com");
    expect(passwordInput.value).toBe("pass123");
  });

  it("calls onSubmit with username, email and password when submitted", () => {
    const mockSubmit = vi.fn();
    render(<RegisterForm onSubmit={mockSubmit} />);

    fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: "user1" } });
    fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "user1@test.com" } });
    fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "pass123" } });

    fireEvent.click(screen.getByRole("button"));

    expect(mockSubmit).toHaveBeenCalledWith({
      username: "user1",
      email: "user1@test.com",
      password: "pass123"
    });
  });
});
