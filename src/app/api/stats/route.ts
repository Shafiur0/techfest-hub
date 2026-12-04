import { NextResponse } from "next/server";
import { EVENT_CONFIG, TRACKS } from "@/lib/event-config";
import { getFormStatus, listAllAttendees } from "@/lib/ezyform";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [form, attendees] = await Promise.all([
      getFormStatus(),
      listAllAttendees(),
    ]);

    const trackCounts: Record<string, number> = {};
    for (const t of TRACKS) trackCounts[t.title] = 0;

    let checkedInCount = 0;
    for (const a of attendees) {
      if (a.checkedIn) checkedInCount++;
      trackCounts[a.track] = (trackCounts[a.track] || 0) + 1;
    }

    return NextResponse.json({
      totalRegistered: attendees.length,
      checkedInCount,
      remainingSeats: Math.max(0, EVENT_CONFIG.maxSeats - attendees.length),
      maxSeats: EVENT_CONFIG.maxSeats,
      acceptingResponses: form.acceptingResponses,
      effectiveStatus: form.effectiveStatus,
      trackCounts,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to load stats",
        totalRegistered: 0,
        checkedInCount: 0,
        remainingSeats: EVENT_CONFIG.maxSeats,
        maxSeats: EVENT_CONFIG.maxSeats,
        acceptingResponses: true,
        effectiveStatus: "open",
        trackCounts: {},
      },
      { status: 200 }
    );
  }
}
