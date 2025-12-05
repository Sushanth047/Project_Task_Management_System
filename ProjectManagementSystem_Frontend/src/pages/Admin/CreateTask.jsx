import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { createTask, addDependency } from "../../api/taskService";
import { getAllProjects } from "../../api/projectService";
import { getAllUsers } from "../../api/authService";

export default function CreateTask() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "NotStarted",
    priority: "Medium",
    startDate: "",
    endDate: "",
    projectId: "",
    assignedToUserId: "",
    dependencyIds: [],
  });

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        setProjects(await getAllProjects());
        setUsers(await getAllUsers());
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "dependencyIds") {
      const arr =
        value.trim() === ""
          ? []
          : value.split(",").map((x) => parseInt(x.trim(), 10));
      setForm((prev) => ({ ...prev, dependencyIds: arr }));
    } else setForm((prev) => ({ ...prev, [name]: value }));
  };

  async function handleSubmit(e) {
  e.preventDefault();

  const payload = {
    title: form.title,
    description: form.description,
    status: form.status,
    priority: form.priority,
    startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
    endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
    projectId: Number(form.projectId),
    assignedToUserId: form.assignedToUserId
      ? Number(form.assignedToUserId)
      : null,
  };

  try {
    const task = await createTask(payload);

    if (form.dependencyIds.length > 0) {
      await addDependency(task.id, form.dependencyIds);
    }

    alert("Task created successfully");
  } catch (err) {
    console.error(err);
    alert("Create failed"); 
  }
}

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="p-6">
          <h1 className="text-2xl font-semibold mb-4">Create Task</h1>

          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-lg shadow max-w-2xl space-y-3"
          >
            <label htmlFor="title" className="sr-only">Title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Title"
              required
              className="w-full p-3 border rounded"
            />

            <label htmlFor="description" className="sr-only">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description"
              required
              className="w-full p-3 border rounded"
            />

            <div className="grid grid-cols-2 gap-3">
              <label htmlFor="status" className="sr-only">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="p-3 border rounded"
              >
                <option value="NotStarted">Not Started</option>
                <option value="Pending">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <label htmlFor="priority" className="sr-only">Priority</label>
              <select
                id="priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="p-3 border rounded"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label htmlFor="startDate" className="sr-only">Start Date</label>
              <input
                id="startDate"
                type="datetime-local"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className="p-3 border rounded"
              />

              <label htmlFor="endDate" className="sr-only">End Date</label>
              <input
                id="endDate"
                type="datetime-local"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                className="p-3 border rounded"
              />
            </div>

            <label htmlFor="projectId" className="sr-only">Project</label>
            <select
              id="projectId"
              name="projectId"
              value={form.projectId}
              onChange={handleChange}
              required
              className="w-full p-3 border rounded"
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <label htmlFor="assignedToUserId" className="sr-only">Assign User</label>
            <select
              id="assignedToUserId"
              name="assignedToUserId"
              value={form.assignedToUserId}
              onChange={handleChange}
              className="w-full p-3 border rounded"
            >
              <option value="">Assign to user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username}
                </option>
              ))}
            </select>

            <label htmlFor="dependencyIds" className="sr-only">Dependency IDs</label>
            <input
              id="dependencyIds"
              name="dependencyIds"
              placeholder="Dependency IDs"
              value={form.dependencyIds.join(", ")}
              onChange={handleChange}
              className="w-full p-3 border rounded"
            />

            <button type ="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">
              Create Task
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
