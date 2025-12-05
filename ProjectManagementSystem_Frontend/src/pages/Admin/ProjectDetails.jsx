import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";
import { getProject } from "../../api/projectService";
import { updateTaskStatus } from "../../api/taskService";

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id);
        setProject(p);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  async function handleMarkComplete(taskId) {
    try {
      setMarking(true);
      await updateTaskStatus(taskId, "Completed");
      const p = await getProject(id);
      setProject(p);
    } catch (e) {
      alert(e.response?.data || e.message || "Could not update task");
    } finally {
      setMarking(false);
    }
  }

  if (loading)
    return (
      <div className="flex min-h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1">
          <Topbar />
          <main className="p-8 text-center text-gray-500">
            Loading project...
          </main>
        </div>
      </div>
    );

  if (!project)
    return (
      <div className="flex min-h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1">
          <Topbar />
          <main className="p-8 text-center text-red-500">
            Project not found.
          </main>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />

        <main className="p-8">
          <div className="max-w-6xl mx-auto">

            <div className="bg-white p-6 rounded-2xl shadow mb-6">
              <div className="flex justify-between items-start gap-6">
                <div>
                  <h1 className="text-3xl font-semibold text-gray-800">
                    {project.name}
                  </h1>
                  <p className="text-gray-600 mt-1">{project.description}</p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600">
                    <div>
                      <div className="text-xs text-gray-400">Assigned To</div>
                      <div className="font-medium">
                        {project.assignedUser?.username ||
                          project.assignedUserName ||
                          project.assignedTo?.username ||
                          (project.assignedUserId
                            ? `User #${project.assignedUserId}`
                            : "Unassigned")}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-400">Owner</div>
                      <div className="font-medium">
                        {project.owner?.username ||
                          project.ownerName ||
                          "—"}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-400">Status</div>
                      <div className="font-medium">
                        {project.status || "N/A"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="text-sm text-gray-400">
                    Created:{" "}
                    {project.createdAt
                      ? new Date(project.createdAt).toLocaleDateString()
                      : "-"}
                  </div>
                  <button
                    onClick={() => navigate("/admin/projects")}
                    className="px-3 py-2 text-sm border rounded"
                  >
                    Back
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow">
              <h2 className="text-2xl font-semibold mb-4">
                Tasks ({(project.tasks || []).length})
              </h2>

              <div className="space-y-4">
                {(project.tasks || []).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => {
                      setSelectedTask(task);
                      setShowModal(true);
                    }}
                    className="p-4 rounded-lg border border-gray-100 hover:shadow-md transition flex justify-between items-start gap-4 cursor-pointer"
                  >
                    <div className="flex-1">
                      <div className="text-lg font-semibold text-gray-800">
                        {task.title}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {task.description}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                        <div>
                          Priority:{" "}
                          <span className="font-medium text-gray-700">
                            {task.priority || "N/A"}
                          </span>
                        </div>

                        <div>
                          Status:{" "}
                          <span className="font-medium">
                            {task.status || "Not Set"}
                          </span>
                        </div>

                        <div>
                          Assigned:{" "}
                          <span className="font-medium">
                            {task.assignedTo?.username ||
                              task.assignedToUsername ||
                              (task.assignedToId
                                ? `User #${task.assignedToId}`
                                : "Unassigned")}
                          </span>
                        </div>

                        <div>
                          Due:{" "}
                          <span className="font-medium">
                            {task.endDate
                              ? new Date(task.endDate).toLocaleDateString()
                              : "No Deadline"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      {task.status?.toLowerCase() !== "completed" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); 
                            handleMarkComplete(task.id);
                          }}
                          disabled={marking}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          {marking ? "..." : "Mark Complete"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {(project.tasks || []).length === 0 && (
                  <div className="text-gray-400">No tasks for this project.</div>
                )}

                {showModal && selectedTask && (
                  <div role="dialog" className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-xl w-[450px] shadow-xl relative">
                      <h2 className="text-2xl font-semibold mb-4">
                        {selectedTask.title}
                      </h2>

                      <div className="space-y-2 text-sm text-gray-700">
                        <p>
                          <strong>Description:</strong>{" "}
                          {selectedTask.description}
                        </p>
                        <p>
                          <strong>Priority:</strong>{" "}
                          {selectedTask.priority ?? "N/A"}
                        </p>
                        <p>
                          <strong>Status:</strong>{" "}
                          {selectedTask.status ?? "N/A"}
                        </p>
                        <p>
                          <strong>Assigned To:</strong>{" "}
                          {selectedTask.assignedTo?.username ||
                            selectedTask.assignedToUsername ||
                            (selectedTask.assignedToId
                              ? `User #${selectedTask.assignedToId}`
                              : "Unassigned")}
                        </p>
                        <p>
                          <strong>Start Date:</strong>{" "}
                          {selectedTask.startDate
                            ? new Date(
                                selectedTask.startDate
                              ).toLocaleDateString()
                            : "Not Set"}
                        </p>
                        <p>
                          <strong>End Date:</strong>{" "}
                          {selectedTask.endDate
                            ? new Date(
                                selectedTask.endDate
                              ).toLocaleDateString()
                            : "Not Set"}
                        </p>
                        <p>
                          <strong>Created:</strong>{" "}
                          {selectedTask.createdAt
                            ? new Date(
                                selectedTask.createdAt
                              ).toLocaleDateString()
                            : "Not Available"}
                        </p>
                      </div>

                      <button
                        onClick={() => setShowModal(false)}
                        className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 w-full"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
