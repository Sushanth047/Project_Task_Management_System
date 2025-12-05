import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AdminTasks from "../../../pages/Admin/AdminTasks";
import * as taskService from "../../../api/taskService";
import * as projectService from "../../../api/projectService";
import { vi } from "vitest";
import { BrowserRouter } from "react-router-dom";
import React, { useState } from "react";

// Mock useLocation and useSearchParams
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ pathname: "/admin/tasks", state: {} }),
    useSearchParams: () => {
      const [sp, setSp] = useState(new URLSearchParams());
      return [sp, setSp];
    },
  };
});

describe("AdminTasks Page", () => {
  beforeEach(() => {
    // Mock API responses
    vi.spyOn(taskService, "getAllTasks").mockResolvedValue([
      { id: 1, title: "Task 1", description: "Desc 1", status: "Pending", dueDate: null, projectId: 1 },
    ]);
    vi.spyOn(projectService, "getAllProjects").mockResolvedValue([
      { id: 1, name: "Project A" },
    ]);
  });

  it("renders without crashing and shows title", async () => {
    render(
      <BrowserRouter>
        <AdminTasks />
      </BrowserRouter>
    );

    expect(await screen.findByText(/All Tasks/i)).toBeInTheDocument();
    expect(await screen.findByText("Task 1")).toBeInTheDocument();
    expect(await screen.findByText("Desc 1")).toBeInTheDocument();
  });

  it("displays Project ID filter and allows input", async () => {
    render(
      <BrowserRouter>
        <AdminTasks />
      </BrowserRouter>
    );

    const projectInput = screen.getByPlaceholderText("Project ID");
    fireEvent.change(projectInput, { target: { value: "1" } });

    await waitFor(() => {
      expect(projectInput.value).toBe("1");
    });
  });

  it("opens EditTaskModal when edit action is triggered", async () => {
    render(
      <BrowserRouter>
        <AdminTasks />
      </BrowserRouter>
    );

    const editButton = await screen.findByRole("button", { name: /Edit/i });
    fireEvent.click(editButton);

    expect(await screen.findByText(/Edit Task/i)).toBeInTheDocument();
  });
});
