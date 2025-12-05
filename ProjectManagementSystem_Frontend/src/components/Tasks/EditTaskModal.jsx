import React, { useState, useEffect } from "react";
import { updateTask } from "../../api/taskService";

export default function EditTaskModal({ task, onClose, onUpdated }) {
  const [form, setForm] = useState(task || {});

  useEffect(() => {
    setForm(task || {});
  }, [task]);

  if (!task) return null;

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
  title: form.title,
  description: form.description,
  status: form.status,
  priority: form.priority,
  startDate: form.startDate || task.startDate,
  dueDate: form.dueDate || task.dueDate,
  assignedToUserId: form.assignedToUserId || task.assignedToUserId,
  projectId: form.projectId || task.projectId,
  tags: form.tags || task.tags,
};

    try {
      await updateTask(task.id, payload);
      alert("Task updated successfully!");
      onUpdated();
      onClose();
    } catch (err) {
      alert(err.response?.data || err.message);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-5 rounded w-[500px] max-h-[90vh] overflow-y-auto space-y-3"
      >
        <h2 className="text-xl font-bold mb-2">Edit Task</h2>

        <input
          name="title"
          value={form.title || ""}
          onChange={handleChange}
          placeholder="Task Title"
          className="w-full p-2 border rounded"
          required
        />

        <textarea
          name="description"
          value={form.description || ""}
          onChange={handleChange}
          placeholder="Task Description"
          className="w-full p-2 border rounded"
        />

        <select
          name="status"
          value={form.status || "NotStarted"}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="NotStarted">Not Started</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          name="priority"
          value={form.priority || "Low"}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <input
          type="date"
          name="startDate"
          value={form.startDate ? form.startDate.split("T")[0] : ""}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />

        <input
          type="date"
          name="dueDate"
          value={form.dueDate ? form.dueDate.split("T")[0] : ""}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />

        <input
          name="assignedToUserId"
          value={form.assignedToUserId || ""}
          onChange={handleChange}
          placeholder="Assign to User ID"
          className="w-full p-2 border rounded"
        />

        <input
          name="projectId"
          value={form.projectId || ""}
          onChange={handleChange}
          placeholder="Project ID"
          className="w-full p-2 border rounded"
        />

        <input
          name="tags"
          value={form.tags || ""}
          onChange={handleChange}
          placeholder="Tags (comma separated)"
          className="w-full p-2 border rounded"
        />

        <input
        name="dependencyTaskId"
        value={form.dependencyTaskId || ""}
        onChange={handleChange}
        placeholder="Dependency Task ID (optional)"
        className="w-full p-2 border rounded"
        />


        <div className="flex justify-end gap-2 mt-3">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            Save
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
