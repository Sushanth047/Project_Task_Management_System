import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { vi } from "vitest";
import * as authService from "../../../api/authService";

vi.mock("../../../components/Projects/ProjectActions", () => {
  return {
    default: ({ onAction, project }) => (
      <button
        data-testid={`edit-btn-${project.id}`}
        onClick={() => onAction("edit", project)}
      >
        Edit
      </button>
    ),
  };
});

vi.mock("../../../components/Projects/EditProjectModal", () => {
  return {
    default: ({ project }) => <div>Edit Project Modal: {project?.name}</div>,
  };
});

vi.mock("../../../api/projectService", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getAllProjects: vi.fn(),
  };
});

vi.mock("../../../api/authService", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getAllUsers: vi.fn(),
    currentAuth: vi.fn(() => ({ user: { id: 1, username: "John" } })),
  };
});

import ProjectsList from "../../../pages/Admin/ProjectsList";
import * as projectService from "../../../api/projectService";

const mockProjects = [
  {
    id: 1,
    name: "Project A",
    description: "Description A",
    status: "NotStarted",
    assignedUser: { username: "John" },
    createdAt: "2025-12-01T00:00:00Z",
  },
  {
    id: 2,
    name: "Project B",
    description: "Description B",
    status: "Completed",
    assignedUser: null,
    createdAt: null,
  },
];

const mockUsers = [
  { id: 1, username: "John" },
  { id: 2, username: "Jane" },
];

describe("ProjectsList Page", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    projectService.getAllProjects.mockResolvedValue(mockProjects);
    authService.getAllUsers.mockResolvedValue(mockUsers);
    authService.currentAuth.mockReturnValue({ user: { id: 1, username: "John" } });
  });

  test("renders all projects", async () => {
    render(
      <BrowserRouter>
        <ProjectsList />
      </BrowserRouter>
    );

    expect(await screen.findByText("Project A")).toBeInTheDocument();
    expect(await screen.findByText("Project B")).toBeInTheDocument();
  });

  test("opens edit modal on edit button click", async () => {
    render(
      <BrowserRouter>
        <ProjectsList />
      </BrowserRouter>
    );

    const editButton = await screen.findByTestId("edit-btn-1");
    fireEvent.click(editButton);

    const modal = await screen.findByText(/Edit Project Modal: Project A/i);
    expect(modal).toBeInTheDocument();
  });
});
