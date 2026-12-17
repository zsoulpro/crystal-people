"use client";
import { useUser } from "@/lib/useUser";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Employee() {
  const router = useRouter();
  const user = useUser();
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    if (user === null || (user && user.role !== "employee"))
      router.push("/login");
  }, [user, router]);

  useEffect(() => {
    if (!user?.id) return;
    fetch("/api/reviews?employee_id=" + user.id)
      .then((r) => r.json())
      .then((d) => setReviews(Array.isArray(d) ? d : []));
  }, [user?.id]);

  if (!user || user.role !== "employee") return null;
  return (
    <main className="max-w-lg mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold">{user.name}: my reviews</h1>
      {reviews.length === 0 && <p>No reviews yet.</p>}
      <ol className="border-l-2 pl-4 space-y-5">
        {reviews.map((r) => (
          <li key={r.id}>
            <p className="font-semibold">
              {new Date(r.month).toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="text-sm">
              Output Quality {r.output_quality}/5 · Attendance {r.attendance}/5
              · Teamwork {r.teamwork}/5
            </p>
            {r.comment && <p className="mt-1">{r.comment}</p>}
          </li>
        ))}
      </ol>
    </main>
  );
}
