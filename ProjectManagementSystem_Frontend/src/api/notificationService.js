import API from "./api";

export async function getMyNotifications() {
  const res = await API.get("/notifications");
  return res.data;
}

export async function markNotificationRead(id) {
  const res = await API.put(`/notifications/${id}/mark-read`);
  return res.data;
}