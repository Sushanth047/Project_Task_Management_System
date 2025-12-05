import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, saveAuth } from "../api/authService";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(username, password);
      saveAuth(res.token, res.role, username);
      if (res.role === "Admin") nav("/admin");
      else nav("/dashboard");
    } catch (err) {
      alert(err.response?.data || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-white p-6">

      {/* TITLE */}
      <h1 className="text-3xl font-bold text-indigo-700 mb-6">
        Project Task Management
      </h1>

      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-semibold mb-5 text-gray-800">Login</h2>

        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Username"
          className="w-full p-3 border rounded mb-3"
        />

        <input
          value={password}
          onChange={e => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          className="w-full p-3 border rounded mb-5"
        />

        <button
          disabled={loading}
          className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

    </div>
  );
}
