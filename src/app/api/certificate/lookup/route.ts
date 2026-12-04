import { NextResponse } from "next/server";
import { DEMO_ATTENDEES, listAllAttendees } from "@/lib/ezyform";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  if (!query || query.length < 3) {
    return NextResponse.json(
      { error: "Enter your registered email or student ID." },
      { status: 400 }
    );
  }

  try {
    const attendees = await listAllAttendees();
    const match = attendees.find(
      (a) =>
        a.email.toLowerCase() === query ||
        (a.studentId && a.studentId.toLowerCase() === query)
    );

    if (match) {
      return NextResponse.json({
        found: true,
        attendee: {
          id: match.id,
          fullName: match.fullName,
          university: match.university,
          department: match.department,
          track: match.track,
          studentId: match.studentId,
          checkedIn: match.checkedIn,
          submittedAt: match.submittedAt,
        },
      });
    }

    // Also allow looking up demo attendee if user tests with demo email
    const demoMatch = DEMO_ATTENDEES.find(
      (a) =>
        a.email.toLowerCase() === query ||
        a.studentId.toLowerCase() === query
    );
    if (demoMatch) {
      return NextResponse.json({
        found: true,
        attendee: {
          id: demoMatch.id,
          fullName: demoMatch.fullName,
          university: demoMatch.university,
          department: demoMatch.department,
          track: demoMatch.track,
          studentId: demoMatch.studentId,
          checkedIn: demoMatch.checkedIn,
          submittedAt: demoMatch.submittedAt,
          isDemo: true,
        },
      });
    }

    return NextResponse.json(
      { found: false, error: "No registration found for that email or student ID." },
      { status: 404 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lookup failed" },
      { status: 500 }
    );
  }
}
