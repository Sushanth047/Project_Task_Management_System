import React, { useEffect, useState } from "react";
import Sidebar from "../components/Layout/Sidebar"; 
import Topbar from "../components/Layout/Topbar";
import { getMyNotifications, markNotificationRead } from "../api/notificationService";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    (async () => {
      try { setNotifications(await getMyNotifications()); } catch(e){}
    })();
  }, []);

  async function markRead(id) {
    try {
      await markNotificationRead(id);
      setNotifications(await getMyNotifications());
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="p-6">
          <h1 className="text-2xl font-semibold mb-4">Notifications</h1>
          <div className="grid gap-3">
            {notifications.map(n => (
              <div key={n.id} className="p-4 bg-white rounded-lg shadow flex justify-between items-start">
                <div>
                  <div className="text-gray-800">{n.message}</div>
                  <div className="text-xs text-gray-400 mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</div>
                </div>
                <div>
                  {!n.isRead && <button onClick={() => markRead(n.id)} className="px-3 py-1 bg-indigo-600 text-white rounded">Mark Read</button>}
                </div>
              </div>
            ))}
            {notifications.length === 0 && <div className="text-gray-400">No notifications.</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
