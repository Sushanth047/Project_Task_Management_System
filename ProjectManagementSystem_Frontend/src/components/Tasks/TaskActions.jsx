import React, { useState } from "react";
import { deleteTask, updateTaskStatus } from "../../api/taskService";

export default function TaskActions({ task, onUpdated, onAction  }) {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      setLoading(true);
      await deleteTask(task.id);
      alert("Task deleted");
      onUpdated();
    } catch (err) {
      alert(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(e) {
    const newStatus = e.target.value;
    try {
      setLoading(true);
      await updateTaskStatus(task.id, newStatus);
      onUpdated();
    } catch (err) {
      alert(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2 mt-3">

      {/* <select>
  <option value="NotStarted">Not Started</option>
  <option value="Pending">Pending</option>
  <option value="Completed">Completed</option>
</select> */}

      <button
        onClick={() => onAction("edit", task)}
        className="px-3 py-1 bg-yellow-500 text-white rounded"
      >
        Edit
        </button>


      {/* DELETE BUTTON */}
      <button
        onClick={handleDelete}
        disabled={loading}
        className="px-3 py-1 bg-red-500 text-white rounded"
      >
        {loading ? "..." : "Delete"}
      </button>

    </div>
  );
}
