import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { setFormAccepting } from "@/lib/ezyform";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const open = Boolean(body.open);

  try {
    await setFormAccepting(open);
    return NextResponse.json({ acceptingResponses: open });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update form status" },
      { status: 500 }
    );
  }
}
