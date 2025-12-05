import API from "./api";

export async function getAllProjects() {
  const res = await API.get("/Projects");
  return res.data;
}

export async function getProject(id) {
  try {
    const res = await API.get(`/Projects/${id}`);
    return res.data;
  } catch (err) {
    if (err.response?.status === 403) {
      throw new Error("You are not allowed to access this project.");
    }
    throw err;
  }
}

export async function createProject(payload) {
  const res = await API.post("/Projects", payload);
  return res.data;
}

export async function updateProject(id, payload) {
  const res = await API.put(`/Projects/${id}`, payload);
  return res.data;
}

export async function deleteProject(id) {
  const res = await API.delete(`/Projects/${id}`);
  return res.data;
}

export async function getMyProjects() {
  const res = await API.get("/Projects/my-projects");
  return res.data;
}
