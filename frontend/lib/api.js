export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Every request goes through here, with the token attached if we have one.
export async function api(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}/api${path}`, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}
