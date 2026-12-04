import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import CertificateView from "@/components/CertificateView";
import { DEMO_ATTENDEES, getAttendeeById } from "@/lib/ezyform";

export const dynamic = "force-dynamic";

export default async function AttendeeCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const demo = DEMO_ATTENDEES.find((a) => a.id === id);
  const attendee = demo || (await getAttendeeById(id));

  if (!attendee) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="h-12 w-12 text-rose-400" />
        <h1 className="mt-4 text-2xl font-bold text-white">
          Registration Not Found
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          We couldn&apos;t find a registration matching that ID. Try searching
          by your email or Student ID instead.
        </p>
        <Link
          href="/certificate"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Lookup
        </Link>
      </div>
    );
  }

  return <CertificateView attendee={attendee} />;
}
