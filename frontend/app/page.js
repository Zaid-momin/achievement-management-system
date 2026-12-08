"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    try {
      const user = await api(isNew ? "/auth/register" : "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      localStorage.setItem("token", user.token);
      localStorage.setItem("user", JSON.stringify({ name: user.name, role: user.role }));
      router.push("/dashboard");
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <main>
      <h1>{isNew ? "Create student account" : "Log in"}</h1>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        {isNew && <input name="name" placeholder="Name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required minLength={8} />
        <button>{isNew ? "Register" : "Log in"}</button>
      </form>
      <p style={{ color: "crimson" }}>{error}</p>
      <button onClick={() => { setIsNew(!isNew); setError(""); }}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
    </main>
  );
}
