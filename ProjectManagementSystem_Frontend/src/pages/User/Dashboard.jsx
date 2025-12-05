import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import CardBox from "../../components/Layout/CardBox";

import { getMyProjects } from "../../api/projectService";
import { getMyTasks } from "../../api/taskService";
import TaskDetailsModal from "../../components/Tasks/TaskDetailsModal";

import { FiFolder, FiClipboard, FiClock, FiCheckCircle, FiArrowRight } from "react-icons/fi";

export default function UserDashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [viewingTask, setViewingTask] = useState(null);
const recentTasks = tasks.slice(-3);

  async function loadTasks() {
    try {
      const res = await getMyTasks();
      setTasks(res || []);
    } catch (err) {
      console.error("Error loading tasks", err);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        setProjects(await getMyProjects() || []);
      } catch {}

      try {
        setTasks(await getMyTasks() || []);
      } catch {}

      try {
        const notifModule = await import("../../api/notificationService");
        setNotifications(await notifModule.getMyNotifications());
      } catch {}
    })();
  }, []);

  const pending = tasks.filter(t => t.status?.toLowerCase() === "pending").length;
  const completed = tasks.filter(t => t.status?.toLowerCase() === "completed").length;
  const overdue = tasks.filter(t =>
    t.dueDate &&
    new Date(t.dueDate) < new Date() &&
    t.status?.toLowerCase() !== "completed"
  ).length;

  const dueToday = tasks.filter(t => {
    if (!t.dueDate) return false;
    const d = new Date(t.dueDate);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;

  const noDeadline = tasks.filter(t => !t.dueDate).length;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Topbar />

        {viewingTask && (
          <TaskDetailsModal
            task={viewingTask}
            onClose={() => setViewingTask(null)}
          />
        )}

        <main className="flex-1 py-8 px-6 flex flex-col items-center gap-8">

          <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <CardBox
              title="My Projects"
              value={projects.length}
              icon={<FiFolder />}
              color="from-indigo-500 to-purple-500"
              onClick={() => navigate("/user/projects")}
            />

            <CardBox
              title="My Tasks"
              value={tasks.length}
              icon={<FiClipboard />}
              color="from-green-400 to-teal-500"
              onClick={() => navigate("/user/my-tasks")}
            />

            <CardBox
              title="Pending"
              value={pending}
              icon={<FiClock />}
              color="from-yellow-400 to-orange-400"
              onClick={() => navigate("/user/my-tasks", { state: { filter: "Pending" } })}
            />

            <CardBox
              title="Completed"
              value={completed}
              icon={<FiCheckCircle />}
              color="from-blue-400 to-blue-600"
              onClick={() => navigate("/user/my-tasks", { state: { filter: "Completed" } })}
            />

            <CardBox
              title="Overdue"
              value={overdue}
              icon={<FiClock />}
              color="from-red-400 to-red-600"
              onClick={() => navigate("/user/my-tasks", { state: { filter: "Overdue" } })}
            />

            <CardBox
              title="Due Today"
              value={dueToday}
              icon={<FiClock />}
              color="from-pink-400 to-rose-400"
              onClick={() => navigate("/user/my-tasks", { state: { filter: "DueToday" } })}
            />

            <CardBox
              title="No Deadline"
              value={noDeadline}
              icon={<FiClock />}
              color="from-slate-400 to-slate-500"
              onClick={() => navigate("/user/my-tasks", { state: { filter: "NoDeadline" } })}
            />
          </div>

          {/* Projects */}
          <div className="w-full max-w-6xl card-center">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-2xl font-semibold ">Recent Projects</h2>

              {/* Non-navigable: show visual button but disabled */}
              <button onClick={() => navigate("/user/projects")}
                type="button"
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition"
                title="View all not available here"
              >
                View All <FiArrowRight />
              </button>
            </div>

            <div className="grid gap-3">
              {[...projects].reverse().map(p => (
                <div
                  key={p.id}
        className="p-4 rounded-xl bg-green-50 border border-green-400 hover:bg-red-100 shadow-sm hover:shadow transition-all"
                >
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-sm text-gray-500">{p.description}</div>
                </div>
              ))}

              {projects.length === 0 && (
                <div className="text-gray-400">No projects yet.</div>
              )}
            </div>
          </div>

          {/* Tasks */}
          <div className="w-full max-w-6xl card-center">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-2xl font-semibold">Recent Tasks</h2>
              <button
                onClick={() => navigate("/user/my-tasks")}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition"
              >
                View All <FiArrowRight />
              </button>
            </div>

            <div className="grid gap-4">
              {recentTasks.length > 0 ? [...recentTasks].reverse().map(task => (
                <div
                  key={task.id}
        className="p-4 rounded-xl bg-green-50 border border-green-400 hover:bg-red-100 shadow-sm hover:shadow transition-all"
                  onClick={() => setViewingTask(task)}
                >
                  <div className="text-lg font-semibold text-gray-800">{task.title}</div>
                  <div className="text-sm text-gray-600">{task.description}</div>
                  <div className="mt-2 text-xs text-gray-500">
                    Status: <strong>{task.status}</strong><br />
                    Due: <strong>{task.createdAt ? new Date(task.crea).toLocaleDateString() : "No Deadline"}</strong>
                  </div>
                </div>
              )) : (
                <div className="text-gray-400">No tasks assigned.</div>
              )}
            </div>
          </div>

          {/* Notifications (unchanged) */}
          <div className="w-full max-w-6xl card-center">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Recent Notifications</h2>
              <button
                onClick={() => navigate("/notifications")}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition"
              >
                View All <FiArrowRight />
              </button>
            </div>

            <div className="grid gap-3">
              {notifications.slice(0, 3).map(n => (
                <div
                  key={n.id}
        className="p-4 rounded-xl bg-green-50 border border-green-400 hover:bg-red-100 shadow-sm hover:shadow transition-all"
                >
                  <div className="text-gray-800">{n.message}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                  </div>
                </div>
              ))}

              {notifications.length === 0 && (
                <div className="text-gray-400">No notifications.</div>
              )}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
