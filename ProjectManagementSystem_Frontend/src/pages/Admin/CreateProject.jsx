import React, { useState } from "react";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { createProject } from "../../api/projectService";

export default function CreateProject() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [assignedUserId, setAssignedUserId] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await createProject({ name, description, assignedUserId: assignedUserId ? Number(assignedUserId) : null });
      alert("Project created");
      setName(""); setDescription(""); setAssignedUserId("");
    } catch (err) {
      alert(err.response?.data || err.message || "Create failed");
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="p-6">
          <h1 className="text-2xl font-semibold mb-4">Create Project</h1>
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow max-w-2xl">
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Project Name" className="w-full p-3 border rounded mb-3" required />
            <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" className="w-full p-3 border rounded mb-3" />
            <input value={assignedUserId} onChange={e=>setAssignedUserId(e.target.value)} placeholder="Assign user id (optional)" className="w-full p-3 border rounded mb-3" />
            <button className="px-4 py-2 bg-indigo-600 text-white rounded">Create Project</button>
          </form>
        </main>
      </div>
    </div>
  );
}
