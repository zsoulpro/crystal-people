import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

const ok = (n: unknown) =>
  Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 5;

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("employee_id");
  if (!id)
    return NextResponse.json(
      { error: "employee_id required" },
      { status: 400 },
    );
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("employee_id", id)
    .order("month", { ascending: false });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const b = await req.json();
  if (
    !b.employee_id ||
    !b.manager_id ||
    !b.month ||
    !ok(b.output_quality) ||
    !ok(b.attendance) ||
    !ok(b.teamwork)
  )
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { error } = await supabase.from("reviews").insert({
    employee_id: b.employee_id,
    manager_id: b.manager_id,
    month: b.month + "-01",
    output_quality: b.output_quality,
    attendance: b.attendance,
    teamwork: b.teamwork,
    comment: (b.comment || "").slice(0, 1000),
  });
  if (error)
    return NextResponse.json(
      {
        error:
          error.code === "23505"
            ? "Review already exists for this month"
            : error.message,
      },
      { status: 400 },
    );
  return NextResponse.json({ ok: true });
}
