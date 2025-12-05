import React, { useState } from "react";

export default function LoginForm({ onSubmit, loading }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ username, password }); }} className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl mb-4">Login</h2>
      <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full p-2 mb-3 border rounded" />
      <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" className="w-full p-2 mb-3 border rounded" />
      <button disabled={loading} className="w-full p-2 bg-blue-600 text-white rounded">{loading ? "Logging..." : "Login"}</button>
    </form>
  );
}
