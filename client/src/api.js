const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch {
    throw new Error("Cannot reach the API. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export const studentsApi = {
  list: (search = "") => request(`/api/students?search=${encodeURIComponent(search)}`),
  create: (student) => request("/api/students", { method: "POST", body: JSON.stringify(student) }),
  update: (id, student) => request(`/api/students/${id}`, { method: "PUT", body: JSON.stringify(student) }),
  remove: (id) => request(`/api/students/${id}`, { method: "DELETE" })
};
