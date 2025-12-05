import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { getMyProjects } from "../../api/projectService";

export default function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const p = await getMyProjects();
        setProjects(p || []);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  useEffect(() => {
    let f = projects.slice();
    if (q) {
      const low = q.toLowerCase();
      f = f.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(low) ||
          (p.description || "").toLowerCase().includes(low)
      );
    }
    setFiltered(f);
  }, [projects, q]);

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      <div className="flex-1">
        <Topbar />
        <main className="p-6">
          <h1 className="text-2xl font-bold mb-4">My Projects</h1>
          <div className="space-y-4">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="bg-white p-4 rounded-2xl shadow flex items-start justify-between cursor-pointer hover:shadow-lg transition"
                onClick={() => navigate(`/user/my-tasks?projectId=${p.id}`)}
              >
                <div>
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-sm text-gray-600">{p.description}</p>
                  <div className="mt-2 text-xs text-gray-500">
                    {p.tasks?.length ?? 0} tasks
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div className="text-gray-400">No projects yet.</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
