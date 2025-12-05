import { render, screen } from "@testing-library/react";
import AdminDashboard from "../../../pages/Admin/Dashboard";
import * as projectService from "../../../api/projectService";
import * as taskService from "../../../api/taskService";
import * as notificationService from "../../../api/notificationService";
import * as authService from "../../../api/authService";
import { vi } from "vitest";
import { BrowserRouter } from "react-router-dom";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => vi.fn() };
});

describe("AdminDashboard Page", () => {
  beforeEach(() => {
    vi.spyOn(projectService, "getAllProjects").mockResolvedValue([
      { id: 1, name: "Project A", description: "Desc A", createdAt: new Date() }
    ]);
    vi.spyOn(taskService, "getAllTasks").mockResolvedValue([
      { id: 1, status: "Pending" }
    ]);
    vi.spyOn(notificationService, "getMyNotifications").mockResolvedValue([
      { id: 1, message: "Notification 1", createdAt: new Date() }
    ]);
    vi.spyOn(authService, "getAllUsers").mockResolvedValue([
      { id: 1, username: "user1" }
    ]);
  });

  it("renders without crashing and displays headings", async () => {
    render(
      <BrowserRouter>
        <AdminDashboard />
      </BrowserRouter>
    );

    expect(await screen.findByText(/Admin Dashboard/i)).toBeInTheDocument();
    expect(await screen.findByText(/Recent Projects/i)).toBeInTheDocument();
    expect(await screen.findByText(/Recent Notifications/i)).toBeInTheDocument();
  });

  it("displays fetched projects, tasks, notifications, and users count", async () => {
    render(
      <BrowserRouter>
        <AdminDashboard />
      </BrowserRouter>
    );

    expect(await screen.findByText("Project A")).toBeInTheDocument();
    expect(await screen.findByText("Notification 1")).toBeInTheDocument();
    expect(await screen.findByText("Users")).toBeInTheDocument();
    expect(await screen.findByTestId("users-count")).toHaveTextContent("1");
    expect(await screen.findByTestId("projects-count")).toHaveTextContent("1");
    expect(await screen.findByTestId("tasks-count")).toHaveTextContent("1");
    expect(await screen.findByTestId("pending-tasks-count")).toHaveTextContent("1");
  });
});
