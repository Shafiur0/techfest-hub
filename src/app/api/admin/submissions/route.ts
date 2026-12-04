import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getFormStatus, listAllAttendees } from "@/lib/ezyform";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [form, attendees] = await Promise.all([
      getFormStatus(),
      listAllAttendees(),
    ]);
    return NextResponse.json({ form, attendees });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load submissions" },
      { status: 500 }
    );
  }
}
