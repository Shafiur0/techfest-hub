import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAttendeeRefillLink } from "@/lib/ezyform";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const data = await createAttendeeRefillLink(id);
    const url = data.url || data.refillUrl || data.link || "";
    return NextResponse.json({ url, raw: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create refill link" },
      { status: 500 }
    );
  }
}
