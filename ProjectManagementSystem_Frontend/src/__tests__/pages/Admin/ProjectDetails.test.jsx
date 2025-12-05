import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProjectDetails from "../../../pages/Admin/ProjectDetails";
import * as projectService from "../../../api/projectService";
import * as taskService from "../../../api/taskService";
import { vi } from "vitest";

const mockProject = {
  id: 1,
  name: "Project 1",
  description: "Project description",
  tasks: [
    {
      id: 1,
      title: "Task 1",
      description: "Task description",
      priority: "High",
      status: "In Progress",
      assignedTo: { username: "User 1" },
      startDate: "2025-01-01",
      endDate: "2025-01-05",
      createdAt: "2025-01-01",
    },
  ],
  assignedUser: { username: "User 1" },
  owner: { username: "Owner 1" },
  status: "Active",
  createdAt: "2025-01-01",
};

vi.mock("../../../api/projectService", () => ({
  getProject: vi.fn(),
}));

vi.mock("../../../api/taskService", () => ({
  updateTaskStatus: vi.fn(),
}));

describe("ProjectDetails Page", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("shows loading state initially", async () => {
    projectService.getProject.mockResolvedValue(mockProject);

    render(
      <MemoryRouter initialEntries={["/admin/projects/1"]}>
        <Routes>
          <Route path="/admin/projects/:id" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading project/i)).toBeInTheDocument();
    const projectName = await screen.findByText("Project 1");
    expect(projectName).toBeInTheDocument();
  });

  it("renders project details and tasks", async () => {
    projectService.getProject.mockResolvedValue(mockProject);

    render(
      <MemoryRouter initialEntries={["/admin/projects/1"]}>
        <Routes>
          <Route path="/admin/projects/:id" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    const projectName = await screen.findByText("Project 1");
    expect(projectName).toBeInTheDocument();
    expect(screen.getByText("Project description")).toBeInTheDocument();

    const assignedToLabel = screen.getByText("Assigned To");
    expect(assignedToLabel).toBeInTheDocument();

    const ownerLabel = screen.getByText("Owner");
    expect(ownerLabel).toBeInTheDocument();

    const statusLabel = screen.getByText("Status");
    expect(statusLabel).toBeInTheDocument();

    const taskCard = screen.getByText("Task 1");
    expect(taskCard).toBeInTheDocument();
  });

  it("opens task modal on task click", async () => {
    projectService.getProject.mockResolvedValue(mockProject);

    render(
      <MemoryRouter initialEntries={["/admin/projects/1"]}>
        <Routes>
          <Route path="/admin/projects/:id" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    const taskCard = await screen.findByText("Task 1");
    fireEvent.click(taskCard);

    const modal = await screen.findByRole("dialog", { hidden: true });
    const modalWithin = within(modal);

    expect(modalWithin.getByText(/Description:/i)).toBeInTheDocument();
    expect(modalWithin.getByText("Task description")).toBeInTheDocument();
    expect(modalWithin.getByText(/Priority:/i)).toBeInTheDocument();

    const closeBtn = modalWithin.getByText(/Close/i);
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(modalWithin.queryByText("Task description")).not.toBeInTheDocument();
    });
  });

  it("marks task as complete", async () => {
    projectService.getProject.mockResolvedValue(mockProject);
    taskService.updateTaskStatus.mockResolvedValue({});

    render(
      <MemoryRouter initialEntries={["/admin/projects/1"]}>
        <Routes>
          <Route path="/admin/projects/:id" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    const completeBtn = await screen.findByText(/Mark Complete/i);
    fireEvent.click(completeBtn);

    await waitFor(() => {
      expect(screen.queryByText(/Mark Complete/i)).toBeInTheDocument();
    });
  });

  it("shows error if project not found", async () => {
    projectService.getProject.mockRejectedValue(new Error("Project not found"));

    render(
      <MemoryRouter initialEntries={["/admin/projects/999"]}>
        <Routes>
          <Route path="/admin/projects/:id" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    const errorMsg = await screen.findByText(/Project not found/i);
    expect(errorMsg).toBeInTheDocument();
  });
});
