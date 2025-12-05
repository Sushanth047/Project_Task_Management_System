import React, { useState } from "react";
import { useNavigate } from "react-router-dom";  
import { deleteProject } from "../../api/projectService";

export default function ProjectActions({ project, onAction, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();   
  const role = localStorage.getItem("role");             

  async function handleDelete() {
    if (!window.confirm(`Delete project "${project.name}" and ALL its tasks?`)) return;

    try {
      setLoading(true);
      await deleteProject(project.id);
      alert("Project deleted successfully");

      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 mt-2 items-end w-full">

      <div className="flex gap-3">
        <button
          data-testid={`edit-btn-${project.id}`}
          onClick={() => onAction("edit", project)} 
          className="px-5 py-1.5 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 text-sm"
        >
          Edit
        </button>

        <button
          onClick={handleDelete}
          className="px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
        >
          Delete
        </button>
      </div>

      <button
        onClick={() => navigate(`/admin/project/${project.id}`)}
        className="px-4 py-2 mr-5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm w-20.5 text-center"
      >
        View Tasks
      </button>

    </div>
  );
}
