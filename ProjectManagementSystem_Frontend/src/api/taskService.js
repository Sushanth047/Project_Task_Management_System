import API from "./api";

export async function getAllTasks() {
  const res = await API.get("/Tasks");
  return res.data;
}

export async function getMyTasks() {
  const res = await API.get("/Tasks/my-tasks");
  return res.data;
}

export async function createTask(payload) {
  const res = await API.post("/Tasks", payload);
  return res.data;
}

export async function updateTaskStatus(taskId, status) {
  const res = await API.patch(`/Tasks/${taskId}`, `"${status}"`, {
    headers: {
      "Content-Type": "application/json"
    }
  });
  return res.data;
}


export async function assignTask(taskId, userId) {
  const res = await API.put(`/Tasks/${taskId}/assign/${userId}`);
  return res.data;
}

export async function addDependency(taskId, dependencyTaskId) {
  if (!taskId || !dependencyTaskId) {
    throw new Error("taskId and dependencyTaskId are required");
  }
  const res = await API.post(`/Tasks/${taskId}/add-dependency/${dependencyTaskId}`);
  return res.data;
}

export async function updateTask(taskId, payload) {
  const res = await API.put(`/Tasks/${taskId}`, payload);
  return res.data;
}

export async function deleteTask(taskId) {
  const res = await API.delete(`/Tasks/${taskId}`);
  return res.data;
}
