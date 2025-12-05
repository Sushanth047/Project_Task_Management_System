import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { currentAuth, logout } from "../../api/authService";
import { FiHome, FiUsers, FiPlusSquare, FiClipboard, FiBell, FiLogOut } from "react-icons/fi";

export default function Sidebar() {
  const auth = currentAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = auth?.role === "Admin";

  const active = (path) =>
    location.pathname === path
      ? "bg-indigo-50 text-indigo-700"
      : "text-gray-700 hover:bg-indigo-50";

  const menu = [
    { title: "Dashboard", path: isAdmin ? "/admin" : "/dashboard", icon: <FiHome /> },
    { title: "Manage Users", path: "/admin/manage-users", icon: <FiUsers />, adminOnly: true },
    { title: "Create Project", path: "/admin/create-project", icon: <FiPlusSquare />, adminOnly: true },
    { title: "Create Task", path: "/admin/create-task", icon: <FiClipboard />, adminOnly: true },
    { title: "Notifications", path: "/notifications", icon: <FiBell /> }
  ];

  function doLogout() {
    logout();
    navigate("/login");
  }

  return (
    <aside className="w-64 bg-red-100 border-r shadow-2xl min-h-screen flex flex-col">

      {/* TOP LEFT PROFILE BLOCK */}
      <div className="p-4 flex items-center gap-3 border-b">
        <img
          src="/src/assets/avatar.png"
          alt="profile"
          className="w-12 h-12 rounded-full border"
        />
        <div>
          <div className="font-bold">{auth?.username ?? "Admin"}</div>
          <div className="text-sm text-gray-500">{auth?.role ?? "Guest"}</div>
        </div>
      </div>

      {/* MENU */}
      <nav className="flex-1 flex flex-col gap-1 p-4">
        {menu.map((m, idx) => {
          if (m.adminOnly && !isAdmin) return null;
          return (
            <Link
              key={idx}
              to={m.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium ${active(m.path)}`}
            >
              <span className="text-xl">{m.icon}</span>
              <span>{m.title}</span>
            </Link>
          );
        })}
      </nav>


    </aside>
  );
}
