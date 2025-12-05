import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register";
import Home from "./pages/Home";

import ProjectDetails from "./pages/Admin/ProjectDetails";

import AdminDashboard from "./pages/Admin/Dashboard";
import CreateProject from "./pages/Admin/CreateProject";
import CreateTask from "./pages/Admin/CreateTask";
import ProjectsList from "./pages/Admin/ProjectsList";
import TasksList from "./pages/Admin/TasksList";
import FilteredTasks from "./pages/Admin/FilteredTasks";
import ManageUsers from "./pages/Admin/ManageUsers";
import Notifications from "./pages/Notifications";
import AdminTasks from "./pages/Admin/AdminTasks.jsx";

import UserDashboard from "./pages/User/Dashboard";
import MyProjects from "./pages/User/MyProjects";
import MyTasks from "./pages/User/MyTasks";

import { currentAuth } from "./api/authService";

function PrivateRoute({ children, roles }) {
  const auth = currentAuth();
  if (!auth?.token) return <Navigate to="/login" />;
  if (roles && !roles.includes(auth.role)) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/projects" element={<ProjectsList />} />
      <Route path="/admin/project/:id" element={
        <PrivateRoute roles={["Admin"]}><ProjectDetails/></PrivateRoute>
      } />

      <Route
              path="/user/project/:id"
              element={
                <PrivateRoute roles={["User"]}>
                  <ProjectDetails />
                </PrivateRoute>
              }
            />

      <Route path="/admin/tasks" element={<TasksList />} />
      <Route path="/admin/manage-projects" element={<ProjectsList />} />
      <Route path="/admin/manage-tasks" element={<AdminTasks />} />

      <Route path="/admin/tasks/:type" element={<FilteredTasks />} />
      <Route path="/admin/users" element={<ManageUsers />} />
      <Route path="/admin/notifications" element={<Notifications />} />

      <Route path="/user/dashboard" element={<UserDashboard />} />
      <Route path="/user/projects" element={<MyProjects />} />
      <Route path="/user/my-tasks" element={<MyTasks />} />

      <Route path="/admin" element={<PrivateRoute roles={["Admin"]}><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/manage-users" element={<PrivateRoute roles={["Admin"]}><ManageUsers /></PrivateRoute>} />
      <Route path="/admin/create-project" element={<PrivateRoute roles={["Admin"]}><CreateProject /></PrivateRoute>} />
      <Route path="/admin/create-task" element={<PrivateRoute roles={["Admin"]}><CreateTask /></PrivateRoute>} />

      <Route path="/dashboard" element={<PrivateRoute roles={["User","Admin"]}><UserDashboard /></PrivateRoute>} />
      <Route path="/my-projects" element={<PrivateRoute roles={["User","Admin"]}><MyProjects /></PrivateRoute>} />
      <Route path="/my-tasks" element={<PrivateRoute roles={["User","Admin"]}><MyTasks /></PrivateRoute>} />

      <Route path="/notifications" element={<PrivateRoute roles={["User","Admin"]}><Notifications /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
