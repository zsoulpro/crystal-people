import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { output_quality, attendance, teamwork, notes } = await req.json();
  const scores = [output_quality, attendance, teamwork];
  if (!scores.every((n) => Number.isInteger(n) && n >= 1 && n <= 5))
    return NextResponse.json({ error: "Invalid scores" }, { status: 400 });

  const prompt = `You help a manager write a monthly performance review comment.
Scores (1-5): Output Quality ${output_quality}, Attendance ${attendance}, Teamwork ${teamwork}.
Manager's rough notes: ${String(notes || "none").slice(0, 500)}
Write 2-3 sentences: specific, balanced and professional. Use only the information above and do not invent facts. Return only the comment text.`;

  const baseUrl = (process.env.AI_BASE_URL || "").replace(/\/$/, "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 400,
        ...(baseUrl.includes("googleapis") ? { reasoning_effort: "low" } : {}),
      }),
    });

    if (!res.ok) {
      console.error("AI error", res.status, await res.text());
      throw new Error("AI request failed");
    }

    const d = await res.json();
    const comment = d.choices?.[0]?.message?.content?.trim();
    if (!comment) throw new Error("Empty response");
    return NextResponse.json({ comment });
  } catch (e) {
    console.error("AI route failed:", e);
    return NextResponse.json(
      { error: "AI is unavailable. Please write the comment manually." },
      { status: 502 },
    );
  } finally {
    clearTimeout(timer);
  }
}
