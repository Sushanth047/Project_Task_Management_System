import API from "./api";

export async function login(username, password) {
  const res = await API.post("/Auth/login", { username, password });
  return {
    token: res.data.token ?? res.data.Token,
    role: res.data.role ?? res.data.Role,
    username: res.data.username ?? res.data.Username ?? username
  };
}

export async function register(username, email, password, role = "User") {
  const res = await API.post("/Auth/register", { username, email, password, role });
  return res.data;
}

export const getAllUsers = async () => {
  const res = await API.get("/users");
  return res.data;
};

export function saveAuth(token, role, username) {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
  localStorage.setItem("username", username);
}


export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

export function currentAuth() {
  return {
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),
    username: localStorage.getItem("username")
  };
}

