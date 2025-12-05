import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { getMyTasks, updateTaskStatus } from "../../api/taskService";
import { getMyProjects } from "../../api/projectService";
import TaskDetailsModal from "../../components/Tasks/TaskDetailsModal";

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null);

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const statusParam = searchParams.get("status") || "";
  const priorityParam = searchParams.get("priority") || "";
  const projectIdParam = searchParams.get("projectId") || "";

  const stateFilter = location.state?.filter;

  async function load() {
    try {
      const [resTasks, resProjects] = await Promise.all([getMyTasks(), getMyProjects()]);
      setTasks(resTasks || []);
      setProjects(resProjects || []);
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markComplete(taskId) {
  try {
    await updateTaskStatus(taskId, "Completed");
    alert("Task marked as completed!");

    setTasks(prev =>
      prev.map(t => t.id === taskId ? { ...t, status: "Completed" } : t)
    );
  } catch (err) {
    console.error(err);
    alert(err.response?.data || err.message);
  }
}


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

  function getTitle() {
    if (stateFilter) return `${stateFilter} Tasks`;
    const parts = [];
    if (statusParam) parts.push(statusParam);
    if (priorityParam) parts.push(`${priorityParam} Priority`);
    let title = parts.length ? parts.join(" ") + " Tasks" : "My Tasks";
    if (projectIdParam) title += ` — Project #${projectIdParam}`;
    if (q) title = `Search: "${q}"`;
    return title;
  }

  const now = new Date();
  let filteredTasks = tasks.slice();

  if (stateFilter) {
    if (stateFilter === "Pending")
      filteredTasks = filteredTasks.filter((t) => t.status?.toLowerCase() === "pending");

    if (stateFilter === "Completed")
      filteredTasks = filteredTasks.filter((t) => t.status?.toLowerCase() === "completed");

    if (stateFilter === "Overdue")
      filteredTasks = filteredTasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < now && t.status?.toLowerCase() !== "completed"
      );

    if (stateFilter === "DueToday")
      filteredTasks = filteredTasks.filter(
        (t) => t.dueDate && new Date(t.dueDate).toDateString() === now.toDateString()
      );

    if (stateFilter === "NoDeadline") filteredTasks = filteredTasks.filter((t) => !t.dueDate);
  } else {
    if (q) {
      const low = q.toLowerCase();
      filteredTasks = filteredTasks.filter(
        (t) =>
          (t.title || "").toLowerCase().includes(low) ||
          (t.description || "").toLowerCase().includes(low) ||
          (t.projectName || "").toLowerCase().includes(low)
      );
    }

    if (statusParam) {
      filteredTasks = filteredTasks.filter(
        (t) => (t.status || "").toLowerCase() === statusParam.toLowerCase()
      );
    }

    if (priorityParam) {
      filteredTasks = filteredTasks.filter(
        (t) => (t.priority || "").toLowerCase() === priorityParam.toLowerCase()
      );
    }

    if (projectIdParam) {
      const id = Number(projectIdParam);
      const projExists = projects.some((p) => p.id === id);
      if (!projExists) {
        filteredTasks = [];
      } else {
        filteredTasks = filteredTasks.filter((t) => t.projectId === id);
      }
    }
  }

  const projectIdProvided = !!projectIdParam;
  const projectExists = projectIdProvided && projects.some((p) => p.id === Number(projectIdParam));
  const hasTasksUnderProject = projectExists && filteredTasks.length > 0;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />

        <main className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">{getTitle()}</h1>

            {!stateFilter && (
              <div className="flex gap-3 items-center">
                <input
                  type="number"
                  placeholder="Project ID"
                  value={projectIdParam}
                  onChange={(e) => setParam("projectId", e.target.value)}
                  className="p-2 border rounded w-28"
                />

                <select
                  value={statusParam}
                  onChange={(e) => setParam("status", e.target.value)}
                  className="p-2 border rounded"
                >
                  <option value="">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="NotStarted">Not Started</option>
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
            )}
          </div>

          {projectIdProvided && !projectExists && (
            <div className="text-red-400 mb-4">Project not found.</div>
          )}

          {projectIdProvided && projectExists && !hasTasksUnderProject && (
            <div className="text-gray-500 mb-4">No tasks under this project.</div>
          )}

          <div className="space-y-3">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((t) => (
                <div
                  key={t.id}
                  className="bg-white p-4 rounded-2xl shadow flex justify-between items-center cursor-pointer hover:shadow-md transition"
                  onClick={() => setSelected(t)}
                >
                  <div>
                    <div className="font-semibold">{t.title}</div>

                    <div className="text-sm text-gray-600">{t.description}</div>

                    <div className="text-xs text-gray-500 mt-1">
                      <div>Status: {t.status}</div>
                      <div>
                        Due:{" "}
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "No Deadline"}
                      </div>
                      {t.endDate && (
                        <div>Completed On: {new Date(t.endDate).toLocaleDateString()}</div>
                      )}
                      {t.projectName && <div>Project: {t.projectName}</div>}
                    </div>
                  </div>

                  <div className="ml-4">
                    {t.status?.toLowerCase() !== "completed" && (
                      <button
  onClick={(e) => {
    e.stopPropagation();
    markComplete(t.id);
  }}
  className="p-2 bg-green-600 text-white rounded"
>
  Mark Complete
</button>

                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-gray-400">No tasks found.</div>
            )}
          </div>
        </main>
      </div>

      {selected && (
        <TaskDetailsModal task={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
