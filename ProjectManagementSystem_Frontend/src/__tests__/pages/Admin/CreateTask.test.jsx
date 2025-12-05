import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CreateTask from "../../../pages/Admin/CreateTask";

import * as taskService from "../../../api/taskService";
import * as projectService from "../../../api/projectService";
import * as authService from "../../../api/authService";

vi.mock("../../../api/taskService");
vi.mock("../../../api/projectService");
vi.mock("../../../api/authService");
vi.mock("../../../utils/auth", () => ({
  currentAuth: () => ({ role: "Admin" })
}));

describe("CreateTask Page", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    global.alert = vi.fn();
  });

  function renderPage() {
    return render(
      <MemoryRouter>
        <CreateTask />
      </MemoryRouter>
    );
  }

  test("renders form inputs", async () => {
    projectService.getAllProjects.mockResolvedValue([{ id: 1, name: "Project A" }]);
    authService.getAllUsers.mockResolvedValue([{ id: 10, username: "John" }]);

    renderPage();

    await waitFor(() => expect(projectService.getAllProjects).toHaveBeenCalled());

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();
    expect(screen.getByLabelText("Status")).toBeInTheDocument();
    expect(screen.getByLabelText("Priority")).toBeInTheDocument();
    expect(screen.getByLabelText("Project")).toBeInTheDocument();
    expect(screen.getByLabelText("Assign User")).toBeInTheDocument();
    expect(screen.getByLabelText("Dependency IDs")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create task/i })).toBeInTheDocument();
  });

  test("updates title input", async () => {
    projectService.getAllProjects.mockResolvedValue([]);
    authService.getAllUsers.mockResolvedValue([]);

    renderPage();

    const titleInput = await screen.findByLabelText("Title");
    fireEvent.change(titleInput, { target: { value: "New Task" } });

    expect(titleInput.value).toBe("New Task");
  });

  test("calls API on submit", async () => {
    projectService.getAllProjects.mockResolvedValue([{ id: 1, name: "Project A" }]);
    authService.getAllUsers.mockResolvedValue([{ id: 10, username: "John" }]);
    taskService.createTask.mockResolvedValue({ id: 999 });

    renderPage();

    await screen.findByLabelText("Title");

    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Test Task" } });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Task description" } });
    fireEvent.change(screen.getByLabelText("Project"), { target: { value: "1" } });

    fireEvent.click(screen.getByRole("button", { name: /create task/i }));

    await waitFor(() => expect(taskService.createTask).toHaveBeenCalled());

    expect(global.alert).toHaveBeenCalledWith("Task created successfully");
  });

  test("shows alert on API error", async () => {
  projectService.getAllProjects.mockResolvedValue([{ id: 1, name: "Project A" }]);
  authService.getAllUsers.mockResolvedValue([{ id: 10, username: "John" }]);

  taskService.createTask.mockRejectedValue(new Error("Create failed"));

  renderPage();

  const titleInput = await screen.findByLabelText("Title");
  const descInput = screen.getByLabelText("Description");
  const projectSelect = await screen.findByLabelText("Project");

  fireEvent.change(titleInput, { target: { value: "Err Task" } });
  fireEvent.change(descInput, { target: { value: "desc" } });
  fireEvent.change(projectSelect, { target: { value: "1" } });

  fireEvent.click(screen.getByRole("button", { name: /create task/i }));

  await waitFor(() => {
    expect(global.alert).toHaveBeenCalledWith("Create failed");
  });
});
});
