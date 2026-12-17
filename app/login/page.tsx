"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Login() {
  const router = useRouter();
  const [people, setPeople] = useState<any[]>([]);
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/employees")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setPeople(d);
        else setErr(d?.error || "Could not load users");
      })
      .catch(() => setErr("Could not load users"));
  }, []);

  function login() {
    const p = people.find((x) => x.id === id);
    if (!p) return setErr("Select a user");
    const expected = p.role === "manager" ? "manager123" : "employee123";
    if (pw !== expected) return setErr("Wrong password");
    localStorage.setItem("user", JSON.stringify(p));
    router.push(p.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <main className="max-w-sm mx-auto mt-20 p-4 space-y-3">
      <h1 className="text-2xl font-bold">Crystal People</h1>
      <select
        className="border p-2 w-full"
        value={id}
        onChange={(e) => setId(e.target.value)}
      >
        <option value="">Select user</option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} ({p.role})
          </option>
        ))}
      </select>
      <input
        className="border p-2 w-full"
        type="password"
        placeholder="Password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
      />
      <button className="bg-black text-white p-2 w-full" onClick={login}>
        Login
      </button>
      {err && <p className="text-red-600">{err}</p>}
      <p className="text-xs text-gray-500">Demo: manager123 / employee123</p>
    </main>
  );
}
