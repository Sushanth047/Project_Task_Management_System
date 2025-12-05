import React, { useEffect, useState } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { getAllTasks } from "../../api/taskService";
import { getAllProjects } from "../../api/projectService";
import TaskActions from "../../components/Tasks/TaskActions";
import EditTaskModal from "../../components/Tasks/EditTaskModal";

export default function AdminTasks() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") || "";
  const statusParam = searchParams.get("status") || "";
  const priorityParam = searchParams.get("priority") || "";
  const projectIdParam = searchParams.get("projectId") || "";
  const stateFilterType = location.state?.filterType || "";

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [editingTask, setEditingTask] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const normalizeStatusLabel = (raw) => {
    if (!raw) return null;
    const s = String(raw).toLowerCase();
    if (s.includes("not") && s.includes("start")) return "Not Started";
    if (s.includes("pending")) return "Pending";
    if (s.includes("complete")) return "Completed";
    if (s.includes("overdue")) return "Overdue";
    if (s.includes("today") || s === "today" || s.includes("due today")) return "Due Today";
    if (s.includes("no") && s.includes("dead")) return "No Deadline";
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  };

  const capitalize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : str);

  const buildTitle = () => {
    const statusLabel = normalizeStatusLabel(statusParam || stateFilterType);
    const bits = [];

    if (projectIdParam) {
      const id = Number(projectIdParam);
      const proj = projects.find((p) => p.id === id);
      if (proj) bits.push(`Project: ${proj.name}`);
      else bits.push(`Project #${id}`);
    }

    if (statusLabel) bits.push(statusLabel);
    if (priorityParam) bits.push(`${capitalize(priorityParam)} Priority`);

    const main = bits.length ? `${bits.join(" ")} Tasks` : "All Tasks";

    if (q && !statusLabel && !priorityParam && !projectIdParam) {
      return `Search: "${q}"`;
    }

    if (q) {
      return `${main} — Search: "${q}"`;
    }

    return main;
  };

  useEffect(() => {
    (async () => {
      try {
        const [all, projList] = await Promise.all([getAllTasks(), getAllProjects()]);
        setTasks(all || []);
        setProjects(projList || []);
      } catch (e) {
        console.error("Failed loading tasks/projects", e);
      }
    })();
  }, []);

  useEffect(() => {
    if (!tasks.length) {
      setFiltered([]);
      return;
    }

    let f = tasks.slice();

    if (q) {
      const low = q.toLowerCase();
      f = f.filter(
        (t) =>
          (t.title || "").toLowerCase().includes(low) ||
          (t.description || "").toLowerCase().includes(low) ||
          (t.projectName || "").toLowerCase().includes(low)
      );
    }

    const statusLabel = normalizeStatusLabel(statusParam || stateFilterType);
    if (statusLabel) {
      if (statusLabel === "Overdue") {
        f = f.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && (t.status || "").toLowerCase() !== "completed");
      } else if (statusLabel === "Due Today") {
        const today = new Date().toISOString().split("T")[0];
        f = f.filter((t) => t.dueDate && t.dueDate.split("T")[0] === today);
      } else if (statusLabel === "No Deadline") {
        f = f.filter((t) => !t.dueDate);
      } else {
        const s = (statusLabel || "").toLowerCase();
        f = f.filter((t) => ((t.status || "").toLowerCase() === s));
      }
    }

    if (priorityParam) {
      const p = priorityParam.toLowerCase();
      f = f.filter((t) => (t.priority || "").toLowerCase() === p);
    }

    if (projectIdParam) {
      const id = Number(projectIdParam);
      const exists = projects.find((p) => p.id === id);
      if (!exists) {
        setFiltered([]);
        return;
      }
      f = f.filter((t) => Number(t.projectId) === id);
    }

    setFiltered(f);
  }, [tasks, projects, q, statusParam, priorityParam, projectIdParam, stateFilterType]);

  function setParam(key, val) {
    const sp = new URLSearchParams(Object.fromEntries(searchParams.entries()));
    if (!val || val === "") sp.delete(key);
    else sp.set(key, val);
    setSearchParams(sp);
  }

  function clearFilters() {
    const sp = new URLSearchParams(Object.fromEntries(searchParams.entries()));
    sp.delete("status");
    sp.delete("priority");
    sp.delete("projectId");
    sp.delete("q");
    setSearchParams(sp);
  }

  function handleTaskAction(type, task) {
    if (type === "edit") {
      setEditingTask(task);
      setEditModalOpen(true);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />

        <main className="p-8 flex flex-col items-center">
          <div className="w-full max-w-6xl">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-semibold">{buildTitle()}</h1>

              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Project ID"
                  value={projectIdParam}
                  onChange={(e) => setParam("projectId", e.target.value)}
                  className="p-2 w-28 border rounded"
                />

                <select
                  value={statusParam}
                  onChange={(e) => setParam("status", e.target.value)}
                  className="p-2 border rounded"
                >
                  <option value="">All Status</option>
                  <option value="NotStarted">Not Started</option>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Overdue">Overdue</option>
                  <option value="DueToday">Due Today</option>
                  <option value="NoDeadline">No Deadline</option>
                </select>

                <select
                  value={priorityParam}
                  onChange={(e) => setParam("priority", e.target.value)}
                  className="p-2 border rounded"
                >
                  <option value="">All Priority</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

                <button onClick={clearFilters} className="px-3 py-1 border rounded">
                  Clear
                </button>
              </div>
            </div>

            {projectIdParam &&
              !projects.find((p) => p.id === Number(projectIdParam)) && (
                <div className="text-red-400 mb-4">Project not found.</div>
              )}

            {projectIdParam &&
              projects.find((p) => p.id === Number(projectIdParam)) &&
              filtered.length === 0 && (
                <div className="text-gray-500 mb-4">No tasks under this project.</div>
              )}

            <div className="grid gap-4">
              {filtered.map((t) => (
                <div
                  key={t.id}
                  className="p-5 bg-white rounded-xl shadow hover:shadow-lg transition border border-gray-100"
                >
                  <div className="text-xl font-semibold text-gray-800">{t.title}</div>
                  <div className="text-gray-600">{t.description}</div>

                  <div className="flex justify-between mt-3 text-sm text-gray-500">
                    <span>Status: {t.status}</span>
                    <span>
                      Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "No Deadline"}
                    </span>
                  </div>

                  <TaskActions
                    task={t}
                    onAction={handleTaskAction}
                    onUpdated={async () => {
                      const all = await getAllTasks();
                      setTasks(all || []);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {editModalOpen && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditModalOpen(false)}
          onUpdated={async () => {
            const all = await getAllTasks();
            setTasks(all || []);
            setEditModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
