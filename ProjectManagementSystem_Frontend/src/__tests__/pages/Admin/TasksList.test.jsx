import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import TasksList from "../../../pages/Admin/TasksList";

vi.mock("../../components/Layout/Sidebar", () => () => <div>Sidebar</div>);
vi.mock("../../components/Layout/Topbar", () => () => <div>Topbar</div>);
vi.mock("../../components/Tasks/TaskActions", () => ({ task, onAction }) => (
  <button onClick={() => onAction("edit", task)}>Edit</button>
));
vi.mock("../../components/Tasks/EditTaskModal", () => ({ task, onClose }) => (
  <div>
    Edit Modal - {task?.title}
    <button onClick={onClose}>Close</button>
  </div>
));

vi.mock("../../../api/taskService", () => ({
  getAllTasks: vi.fn(),
}));
vi.mock("../../../api/projectService", () => ({
  getAllProjects: vi.fn(),
}));

import { getAllTasks } from "../../../api/taskService";
import { getAllProjects } from "../../../api/projectService";

describe("TasksList Component", () => {
  const mockTasks = [
    { id: 1, title: "Task 1", description: "Desc 1", status: "Pending", priority: "High", projectId: 1, projectName: "Project A", dueDate: null },
    { id: 2, title: "Task 2", description: "Desc 2", status: "Completed", priority: "Low", projectId: 1, projectName: "Project A", dueDate: "2025-12-05T00:00:00Z" },
  ];

  const mockProjects = [{ id: 1, name: "Project A" }];

  beforeEach(() => {
    getAllTasks.mockResolvedValue(mockTasks);
    getAllProjects.mockResolvedValue(mockProjects);
  });

  it("renders without crashing and displays tasks", async () => {
    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Routes>
          <Route path="/tasks" element={<TasksList />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Task 1")).toBeInTheDocument();
      expect(screen.getByText("Task 2")).toBeInTheDocument();
    });

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Notifications")).toBeInTheDocument();

  });

  it("filters tasks by search query", async () => {
    render(
      <MemoryRouter initialEntries={["/tasks?q=Task 1"]}>
        <Routes>
          <Route path="/tasks" element={<TasksList />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Task 1")).toBeInTheDocument();
      expect(screen.queryByText("Task 2")).not.toBeInTheDocument();
    });
  });

  it("opens and closes edit modal on TaskActions click", async () => {
    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Routes>
          <Route path="/tasks" element={<TasksList />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Task 1")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Edit")[0]);

await waitFor(() => {
  expect(screen.getByText("Edit Task")).toBeInTheDocument();
  expect(screen.getByDisplayValue("Task 1")).toBeInTheDocument();
});

    fireEvent.click(screen.getByText("Cancel"));

    await waitFor(() => {
      expect(screen.queryByText("Edit Modal - Task 1")).not.toBeInTheDocument();
    });
  });

  it("clears filters", async () => {
    render(
      <MemoryRouter initialEntries={["/tasks?q=Task 1&status=Pending&priority=High&projectId=1"]}>
        <Routes>
          <Route path="/tasks" element={<TasksList />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("1")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Pending")).toBeInTheDocument();
      expect(screen.getByDisplayValue("High")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Clear"));

    await waitFor(() => {
      expect(screen.getByDisplayValue("")).toBeInTheDocument();
      expect(screen.getByDisplayValue("")).toBeInTheDocument();
      expect(screen.getByDisplayValue("")).toBeInTheDocument();
    });
  });
});
