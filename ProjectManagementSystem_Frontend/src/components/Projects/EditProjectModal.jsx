import React, { useEffect, useState } from "react";
import { updateProject } from "../../api/projectService";
import { getAllUsers } from "../../api/authService";

export default function EditProjectModal({ project, onClose, onUpdated }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    assignedUserId: null,
  });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (project) {
      setForm({
        name: project.name ?? "",
        description: project.description ?? "",
        assignedUserId: project.assignedUserId ?? project.assignedUser?.id ?? null
      });
    }
  }, [project]);

  useEffect(() => {
    (async () => {
      try {
        const u = await getAllUsers();
        setUsers(u || []);
      } catch (e) {
        console.error("Could not load users", e);
      }
    })();
  }, []);

  if (!project) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === "assignedUserId" ? (value === "0" ? null : Number(value)) : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      name: form.name ?? "",
      description: form.description ?? "",
      assignedUserId: form.assignedUserId === null ? null : form.assignedUserId
    };

    try {
      await updateProject(project.id, payload);
      alert("Project updated");
      onUpdated?.();
      onClose?.();
    } catch (err) {
      alert(err.response?.data || err.message);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded w-[520px] space-y-3">
        <h2 className="text-xl font-bold mb-2">Edit Project</h2>

        <label className="block text-sm">
          Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full p-2 border rounded mt-1"
            placeholder="Project name (can be empty)"
          />
        </label>

        <label className="block text-sm">
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="w-full p-2 border rounded mt-1"
            rows={3}
            placeholder="Description (optional)"
          />
        </label>

        <label className="block text-sm">
          Assigned User
          <select
            name="assignedUserId"
            value={form.assignedUserId ?? "0"}
            onChange={handleChange}
            className="w-full p-2 border rounded mt-1"
          >
            <option value="0">Unassigned</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>
                {u.username || u.userName || `User #${u.id}`}
              </option>
            ))}
          </select>
        </label>

        <div className="flex gap-2 mt-3">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-400 text-white rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
}
