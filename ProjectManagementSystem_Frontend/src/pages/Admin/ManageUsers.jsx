import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Layout/Sidebar";
import Topbar from "../../components/Layout/Topbar";

import API from "../../api/api";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await API.get("/Users");
        setUsers(res.data || []);
      } catch (e) { console.error(e); alert("Could not fetch users"); }
    })();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="p-6">
          <h1 className="text-2xl font-semibold mb-4">Manage Users</h1>
          <div className="bg-white p-4 rounded-lg shadow">
            <table className="w-full text-left">
              <thead>
                <tr className="text-sm text-gray-500"><th className="py-2">Id</th><th>Username</th><th>Role</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-t">
                    <td className="py-2">{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
