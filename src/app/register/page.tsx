import Link from "next/link";
import { ArrowLeft, Award, ExternalLink, ShieldCheck } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/event-config";
import { getFormStatus } from "@/lib/ezyform";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  let accepting = true;
  try {
    const status = await getFormStatus();
    accepting = status.acceptingResponses;
  } catch {
    accepting = true;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Event Overview
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Register for {EVENT_CONFIG.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {EVENT_CONFIG.date} • {EVENT_CONFIG.venue}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
              accepting
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                accepting ? "bg-emerald-400 animate-pulse" : "bg-rose-400"
              }`}
            />
            {accepting ? "Accepting Responses" : "Registration Closed"}
          </span>

          <a
            href={EVENT_CONFIG.publicFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            Open in New Tab
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Embedded Live EzyForm */}
      <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b12] shadow-2xl shadow-violet-950/30">
        <iframe
          src={EVENT_CONFIG.publicFormUrl}
          title={`${EVENT_CONFIG.name} Registration Form`}
          className="h-[760px] w-full border-0"
          allow="clipboard-write"
        />
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row">
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <ShieldCheck className="h-5 w-5 shrink-0 text-violet-400" />
          <span>
            Already submitted? Look up your registration to get your QR Pass &
            Certificate.
          </span>
        </div>
        <Link
          href="/certificate"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
        >
          <Award className="h-4 w-4 text-amber-400" />
          Get My Pass / Certificate
        </Link>
      </div>
    </div>
  );
}
