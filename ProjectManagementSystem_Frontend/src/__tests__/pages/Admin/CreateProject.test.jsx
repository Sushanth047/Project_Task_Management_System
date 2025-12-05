import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import CreateProject from "../../../pages/Admin/CreateProject";
import * as projectService from "../../../api/projectService";
import { BrowserRouter } from "react-router-dom";

describe("CreateProject Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.alert = vi.fn();
  });

  it("renders form with all inputs and button", () => {
    render(
      <BrowserRouter>
        <CreateProject />
      </BrowserRouter>
    );

    expect(screen.getByPlaceholderText(/project name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/description/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/assign user id/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /create project/i })
    ).toBeInTheDocument();
  });

  it("updates state when typing in inputs", () => {
    render(
      <BrowserRouter>
        <CreateProject />
      </BrowserRouter>
    );

    const nameInput = screen.getByPlaceholderText(/project name/i);
    const descInput = screen.getByPlaceholderText(/description/i);
    const userInput = screen.getByPlaceholderText(/assign user id/i);

    fireEvent.change(nameInput, { target: { value: "Test Project" } });
    fireEvent.change(descInput, { target: { value: "Test Description" } });
    fireEvent.change(userInput, { target: { value: "2" } });

    expect(nameInput.value).toBe("Test Project");
    expect(descInput.value).toBe("Test Description");
    expect(userInput.value).toBe("2");
  });

  it("calls createProject API with correct data on submit", async () => {
    vi.spyOn(projectService, "createProject")
      .mockResolvedValueOnce({ data: {} });

    render(
      <BrowserRouter>
        <CreateProject />
      </BrowserRouter>
    );

    const nameInput = screen.getByPlaceholderText(/project name/i);
    const descInput = screen.getByPlaceholderText(/description/i);
    const userInput = screen.getByPlaceholderText(/assign user id/i);

    const submitBtn = screen.getByRole("button", { name: /create project/i });

    fireEvent.change(nameInput, { target: { value: "Test Project" } });
    fireEvent.change(descInput, { target: { value: "Test Description" } });
    fireEvent.change(userInput, { target: { value: "2" } });

    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(projectService.createProject).toHaveBeenCalledWith({
      name: "Test Project",
      description: "Test Description",
      assignedUserId: 2,
    });

    expect(nameInput.value).toBe("");
    expect(descInput.value).toBe("");
    expect(userInput.value).toBe("");

    expect(global.alert).toHaveBeenCalledWith("Project created");
  });

it("shows alert on API error", async () => {
  vi.spyOn(projectService, "createProject")
    .mockRejectedValueOnce({
      response: { data: "Error occurred" },
    });

  render(
    <BrowserRouter>
      <CreateProject />
    </BrowserRouter>
  );

  const nameInput = screen.getByPlaceholderText(/project name/i);
  fireEvent.change(nameInput, { target: { value: "X" } });

  const submitBtn = screen.getByRole("button", { name: /create project/i });

  await act(async () => {
    fireEvent.click(submitBtn);
  });

  expect(projectService.createProject).toHaveBeenCalled();
  expect(global.alert).toHaveBeenCalledWith("Error occurred");
})
});