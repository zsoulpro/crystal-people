"use client";
import { useUser } from "@/lib/useUser";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Manager() {
  const router = useRouter();
  const user = useUser();
  const [emps, setEmps] = useState<any[]>([]);
  const [f, setF] = useState({
    employee_id: "",
    month: "",
    output_quality: 3,
    attendance: 3,
    teamwork: 3,
    comment: "",
  });
  const [msg, setMsg] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (user === null || (user && user.role !== "manager"))
      router.push("/login");
  }, [user, router]);

  useEffect(() => {
    fetch("/api/employees")
      .then((r) => r.json())
      .then((d) => setEmps(d.filter((x: any) => x.role === "employee")));
  }, []);

  async function draftComment() {
    setMsg("");
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          output_quality: f.output_quality,
          attendance: f.attendance,
          teamwork: f.teamwork,
          notes: f.comment,
        }),
      });
      const d = await res.json();
      if (res.ok) setF((p) => ({ ...p, comment: d.comment }));
      else setMsg(d.error);
    } catch {
      setMsg("AI is unavailable. Please write the comment manually.");
    }
    setAiLoading(false);
  }

  async function submit() {
    setMsg("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, manager_id: user.id }),
    });
    const d = await res.json();
    setMsg(res.ok ? "Review submitted" : d.error);
  }

  const score = (
    k: "output_quality" | "attendance" | "teamwork",
    label: string,
  ) => (
    <label className="block">
      {label}: {f[k]}
      <input
        type="range"
        min={1}
        max={5}
        value={f[k]}
        className="w-full"
        onChange={(e) => setF({ ...f, [k]: Number(e.target.value) })}
      />
    </label>
  );

  if (!user || user.role !== "manager") return null;
  return (
    <main className="max-w-lg mx-auto p-4 space-y-3">
      <h1 className="text-2xl font-bold">Manager dashboard</h1>
      <select
        className="border p-2 w-full"
        value={f.employee_id}
        onChange={(e) => setF({ ...f, employee_id: e.target.value })}
      >
        <option value="">Select employee</option>
        {emps.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </select>
      <input
        className="border p-2 w-full"
        type="month"
        value={f.month}
        onChange={(e) => setF({ ...f, month: e.target.value })}
      />
      {score("output_quality", "Output Quality")}
      {score("attendance", "Attendance")}
      {score("teamwork", "Teamwork")}
      <textarea
        className="border p-2 w-full"
        rows={4}
        placeholder="Comment"
        value={f.comment}
        onChange={(e) => setF({ ...f, comment: e.target.value })}
      />
      <button
        className="border p-2 w-full"
        onClick={draftComment}
        disabled={aiLoading}
      >
        {aiLoading ? "Drafting..." : "Draft comment with AI"}
      </button>
      <button className="bg-black text-white p-2 w-full" onClick={submit}>
        Submit review
      </button>
      {msg && <p>{msg}</p>}
    </main>
  );
}
