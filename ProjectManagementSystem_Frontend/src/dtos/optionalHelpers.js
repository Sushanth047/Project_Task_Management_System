export function normalizeTask(t) {
  return {
    id: t.id,
    title: t.title,
    description: t.description ?? t.description ?? "",
    status: t.status,
    projectId: t.projectId
  };
}
