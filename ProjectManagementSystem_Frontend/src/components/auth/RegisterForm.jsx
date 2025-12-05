import React, { useState } from "react";

export default function RegisterForm({ onSubmit }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ username, email, password }); }} className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl mb-4">Register</h2>
      <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full p-2 mb-3 border rounded" />
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full p-2 mb-3 border rounded" />
      <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" className="w-full p-2 mb-3 border rounded" />
      <button className="w-full p-2 bg-green-600 text-white rounded">Register</button>
    </form>
  );
}
