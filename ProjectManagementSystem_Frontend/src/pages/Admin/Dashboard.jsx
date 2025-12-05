import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import CardBox from "../../components/Layout/CardBox";

import { getAllProjects } from "../../api/projectService";
import { getAllTasks } from "../../api/taskService";
import { getMyNotifications } from "../../api/notificationService";
import { getAllUsers } from "../../api/authService";

import {
  FiFolder,
  FiClipboard,
  FiClock,
  FiCheckCircle,
  FiUser,
  FiArrowRight,
} from "react-icons/fi";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [usersCount, setUsersCount] = useState(0);

  useEffect(() => {
    (async () => {
      try { setProjects(await getAllProjects() || []); } catch {}
      try { setTasks(await getAllTasks() || []); } catch {}
      try { setNotifications(await getMyNotifications() || []); } catch {}
      try { 
        const users = await getAllUsers();
        setUsersCount(users?.length || 0);
      } catch {}
    })();
  }, []);

  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const pending = tasks.filter(t => t.status?.toLowerCase() === "pending").length;
  const completed = tasks.filter(t => t.status?.toLowerCase() === "completed").length;
  const overdue = tasks.filter(
    t =>
      t.dueDate &&
      new Date(t.dueDate) < new Date() &&
      t.status?.toLowerCase() !== "completed"
  ).length;

  const dueToday = tasks.filter(t => {
    if (!t.dueDate) return false;
    const d = new Date(t.dueDate);
    return d.toDateString() === new Date().toDateString();
  }).length;

  const noDeadline = tasks.filter(t => !t.dueDate).length;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
    
      <div className="flex-1 flex flex-col">
        <Topbar />

        <main className="flex-1 py-10 px-8 bg-grey-100 flex flex-col items-center gap-12">

          <div className="w-full max-w-7xl">
            <h1 className="text-3xl font-bold text-gray-800">
              Admin Dashboard
            </h1>
            <p className="text-gray-500 mt-1">
              Overview of your organization’s projects, tasks and activity.
            </p>
          </div>

          <div className="w-full max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            <div onClick={() => navigate("/admin/manage-users")}>
              <CardBox title="Users" testId="users-count" value={usersCount} icon={<FiUser />} color="from-indigo-500 to-purple-500" />
            </div>

            <div onClick={() => navigate("/admin/projects")}>
              <CardBox title="Projects" testId="projects-count" value={totalProjects} icon={<FiFolder />} color="from-indigo-500 to-violet-500" />
            </div>

            <div onClick={() => navigate("/admin/tasks")}>
              <CardBox title="Tasks" testId="tasks-count" value={totalTasks} icon={<FiClipboard />} color="from-green-400 to-teal-500" />
            </div>

            <div onClick={() => navigate("/admin/tasks?status=Pending")}>
              <CardBox title="Pending Tasks"  testId="pending-tasks-count" value={pending} icon={<FiClock />} color="from-yellow-400 to-orange-400" />
            </div>

            <div onClick={() => navigate("/admin/tasks?status=Completed")}>
              <CardBox title="Completed" testId="completed-tasks-count" value={completed} icon={<FiCheckCircle />} color="from-blue-400 to-blue-600" />
            </div>

            <div onClick={() => navigate("/admin/tasks?status=Overdue")}>
              <CardBox title="Overdue" value={overdue} icon={<FiClock />} color="from-red-400 to-red-600" />
            </div>

            <div onClick={() => navigate("/admin/tasks?status=DueToday")}>
              <CardBox title="Due Today" value={dueToday} icon={<FiClock />} color="from-pink-400 to-rose-400" />
            </div>

            <div onClick={() => navigate("/admin/tasks?status=NoDeadline")}>
              <CardBox title="No Deadline" value={noDeadline} icon={<FiClock />} color="from-slate-400 to-slate-500" />
            </div>

          </div>

          <div className="w-full max-w-7xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Recent Projects</h2>
              <button
                onClick={() => navigate("/admin/projects")}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition"
              >
                View All <FiArrowRight />
              </button>
            </div>

            <div className="grid gap-4">
              {projects.slice(0, 5).reverse().map(p => (
                <div
                  key={p.id}
        className="p-4 rounded-xl bg-green-50 border border-green-400 hover:bg-red-100 shadow-sm hover:shadow transition-all"
                >
                  <div className="font-semibold text-gray-800 text-lg">{p.name}</div>
                  <div className="text-sm text-gray-500">{p.description}</div>
                  <div className="text-xs text-gray-400 mt-2">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}
                  </div>
                </div>
              ))}

              {projects.length === 0 && (
                <div className="text-gray-400">No projects yet.</div>
              )}
            </div>
          </div>

          <div className="w-full max-w-7xl">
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
