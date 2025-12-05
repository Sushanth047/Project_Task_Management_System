
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5136/api",
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
}, err => Promise.reject(err));

export default API;