import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { getAllProjects } from "../../api/projectService";
import ProjectActions from "../../components/Projects/ProjectActions";
import EditProjectModal from "../../components/Projects/EditProjectModal";
import { getAllUsers } from "../../api/authService";

export default function ProjectsList() {
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [editingProject, setEditingProject] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [users, setUsers] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const userIdParam = searchParams.get("userId") || "";

  async function loadProjects() {
    try {
      setLoading(true);
      const p = await getAllProjects();
      setProjects(p || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    try {
      const u = await getAllUsers();
      setUsers(u || []);
    } catch (e) {}
  }

  useEffect(() => {
    loadProjects();
    loadUsers();
  }, []);

  useEffect(() => {
    let f = projects || [];

    if (q) {
      const low = q.toLowerCase();
      f = f.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(low) ||
          (p.description || "").toLowerCase().includes(low)
      );
    }

    if (userIdParam) {
      const uid = Number(userIdParam);
      if (!Number.isNaN(uid)) {
        f = f.filter((p) => p.assignedUserId === uid || p.assignedUser?.id === uid);
      }
    }

    setFiltered(f);
  }, [projects, q, userIdParam]);

  function handleAction(type, project) {
    if (type === "edit") {
      setEditingProject(project);
      setEditModalOpen(true);
    }
  }

  function onUserFilterChange(e) {
    const val = e.target.value;
    const sp = new URLSearchParams(Object.fromEntries(searchParams.entries()));
    if (val === "" || val === "0") sp.delete("userId");
    else sp.set("userId", val);
    setSearchParams(sp);
  }

  function clearFilters() {
    const sp = new URLSearchParams(Object.fromEntries(searchParams.entries()));
    sp.delete("userId");
    sp.delete("q");
    setSearchParams(sp);
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />

        <main className="p-8 flex flex-col items-center">
          <div className="w-full max-w-6xl">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-semibold">All Projects</h1>

              <div className="flex items-center gap-3">
                <select
                  value={userIdParam || ""}
                  onChange={onUserFilterChange}
                  className="p-2 border rounded"
                >
                  <option value="">All users</option>
                  <option value="0">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.username || u.userName || `User #${u.id}`}
                    </option>
                  ))}
                </select>

                <button onClick={clearFilters} className="px-3 py-1 border rounded">
                  Clear
                </button>
              </div>
            </div>

            <div className="grid gap-6">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="p-6 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-gray-200"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="text-2xl font-semibold text-gray-800">{p.name}</div>
                      <div className="text-gray-500 mt-1">{p.description}</div>

                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600">
                        <div>
                          <div className="text-xs text-gray-400">Assigned To</div>
                          <div className="font-medium">
                            {p.assignedUser?.username ||
                              p.assignedUserName ||
                              p.assignedTo?.username ||
                              (p.assignedUserId ? `User #${p.assignedUserId}` : "Unassigned")}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-gray-400">Status</div>
                          <div className="font-medium">{p.status || "Not Set"}</div>
                        </div>

                        <div>
                          <div className="text-xs text-gray-400">Created</div>
                          <div className="font-medium">
                            {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "Not Available"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="flex gap-3">
                        <ProjectActions project={p} onAction={handleAction} onUpdated={loadProjects} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && (
                <div className="text-gray-400 text-center">No projects match your filters.</div>
              )}
            </div>
          </div>
        </main>
      </div>

      {editModalOpen && (
        <EditProjectModal
          project={editingProject}
          onClose={() => setEditModalOpen(false)}
          onUpdated={loadProjects}
        />
      )}
    </div>
  );
}
