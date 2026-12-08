"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, API } from "../../lib/api";

// One page, two views: what you see depends on your role.
export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setItems(await api(`/achievements?${new URLSearchParams({ search, status })}`));
    } catch (problem) {
      setError(problem.message);
    }
  }, [search, status]);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (!saved) return router.push("/");
    setUser(JSON.parse(saved));
    load();
  }, [load, router]);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (problem) {
      setError(problem.message);
    }
  }

  function add(event) {
    event.preventDefault();
    const form = event.target;
    run(async () => {
      await api("/achievements", { method: "POST", body: new FormData(form) });
      form.reset();
    });
  }

  const review = (id, value) =>
    run(() => api(`/achievements/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: value }),
    }));

  function logout() {
    localStorage.clear();
    router.push("/");
  }

  if (!user) return null;
  return (
    <main>
      <h1>{user.role === "admin" ? "Admin dashboard" : "My achievements"}</h1>
      <p>Signed in as {user.name} <button onClick={logout}>Log out</button></p>

      {user.role === "student" && (
        <form onSubmit={add} style={{ display: "grid", gap: 8, marginBottom: 24 }}>
          <input name="title" placeholder="Title" required />
          <select name="category">
            <option value="technical">Technical</option>
            <option value="sports">Sports</option>
            <option value="cultural">Cultural</option>
          </select>
          <input name="certificate" type="file" accept=".pdf,.png,.jpg,.jpeg" />
          <button>Submit</button>
        </form>
      )}

      <input placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>
      <p style={{ color: "crimson" }}>{error}</p>

      <ul>
        {items.map((item) => (
          <li key={item._id}>
            <b>{item.title}</b> ({item.category}): {item.status}
            {user.role === "admin" && ` by ${item.student?.name}`}{" "}
            {item.certificateUrl && (
              <a target="_blank" rel="noreferrer"
                 href={item.certificateUrl.startsWith("/") ? API + item.certificateUrl : item.certificateUrl}>
                certificate
              </a>
            )}{" "}
            {user.role === "admin" && item.status === "pending" && (
              <>
                <button onClick={() => review(item._id, "approved")}>Approve</button>
                <button onClick={() => review(item._id, "rejected")}>Reject</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
