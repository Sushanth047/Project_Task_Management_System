import React from "react";

export default function TaskDetailsModal({ task, onClose }) {
  if (!task) return null;

  const formatDate = dateStr => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-5 rounded w-[500px] max-h-[90vh] overflow-y-auto space-y-3">
        <h2 className="text-xl font-bold mb-2">Task Details</h2>

        <div>
          <strong>Title:</strong> {task.title || "N/A"}
        </div>

        <div>
          <strong>Description:</strong> {task.description || "N/A"}
        </div>

        <div>
          <strong>Status:</strong> {task.status || "N/A"}
        </div>

        <div>
          <strong>Priority:</strong> {task.priority || "N/A"}
        </div>

        <div>
          <strong>Start Date:</strong> {formatDate(task.startDate)}
        </div>

        <div>
          <strong>Due Date:</strong> {formatDate(task.dueDate)}
        </div>

        <div>
          <strong>Assigned To User ID:</strong> {task.assignedToUserId || "N/A"}
        </div>

        <div>
          <strong>Project ID:</strong> {task.projectId || "N/A"}
        </div>

        {task.tags && task.tags.length > 0 && (
          <div>
            <strong>Tags:</strong> {Array.isArray(task.tags) ? task.tags.join(", ") : task.tags}
          </div>
        )}

        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
