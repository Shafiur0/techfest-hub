import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { toggleAttendeeCheckIn } from "@/lib/ezyform";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const result = await toggleAttendeeCheckIn(id);
    return NextResponse.json({ id, checkedIn: Boolean(result.unlisted) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Check-in toggle failed" },
      { status: 500 }
    );
  }
}
