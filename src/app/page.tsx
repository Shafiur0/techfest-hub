import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  QrCode,
  Sparkles,
  Users,
} from "lucide-react";
import { EVENT_CONFIG, FAQS, SCHEDULE, TRACKS } from "@/lib/event-config";
import { getFormStatus, listAllAttendees } from "@/lib/ezyform";

export const dynamic = "force-dynamic";

async function getLiveOverview() {
  try {
    const [form, attendees] = await Promise.all([
      getFormStatus(),
      listAllAttendees(),
    ]);
    const trackCounts: Record<string, number> = {};
    for (const t of TRACKS) trackCounts[t.title] = 0;
    for (const a of attendees) {
      trackCounts[a.track] = (trackCounts[a.track] || 0) + 1;
    }
    return {
      totalRegistered: attendees.length,
      remainingSeats: Math.max(0, EVENT_CONFIG.maxSeats - attendees.length),
      acceptingResponses: form.acceptingResponses,
      trackCounts,
    };
  } catch {
    return {
      totalRegistered: 0,
      remainingSeats: EVENT_CONFIG.maxSeats,
      acceptingResponses: true,
      trackCounts: {} as Record<string, number>,
    };
  }
}

export default async function HomePage() {
  const stats = await getLiveOverview();
  const fillPercent = Math.min(
    100,
    Math.round((stats.totalRegistered / EVENT_CONFIG.maxSeats) * 100)
  );

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Hero Glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl">
        <div className="h-[34rem] w-[60rem] rounded-full bg-gradient-to-tr from-violet-600/25 via-fuchsia-500/15 to-cyan-500/20" />
      </div>

      {/* Hero Section */}
      <section className="bg-grid relative border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-200">
              <span
                className={`h-2 w-2 rounded-full ${
                  stats.acceptingResponses
                    ? "bg-emerald-400 animate-pulse"
                    : "bg-rose-400"
                }`}
              />
              {stats.acceptingResponses
                ? `Registrations Open • ${stats.remainingSeats} of ${EVENT_CONFIG.maxSeats} seats left`
                : "Registrations Currently Closed"}
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              {EVENT_CONFIG.name}
              <span className="mt-2 block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">
                {EVENT_CONFIG.tagline}
              </span>
            </h1>

            <p className="mt-6 text-lg leading-8 text-zinc-300">
              {EVENT_CONFIG.subtitle}
            </p>

            {/* Event Meta Pills */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-zinc-300">
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <Calendar className="h-4 w-4 text-violet-400" />
                {EVENT_CONFIG.date}
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <Clock className="h-4 w-4 text-cyan-400" />
                {EVENT_CONFIG.time}
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <MapPin className="h-4 w-4 text-fuchsia-400" />
                {EVENT_CONFIG.venue}
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-base font-semibold text-white shadow-xl shadow-violet-600/30 transition hover:bg-violet-500"
              >
                Register Free Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/certificate"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
              >
                <Award className="h-4 w-4 text-amber-400" />
                Get Pass & Certificate
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                Organizer Portal
              </Link>
            </div>
          </div>

          {/* Live Stats Bar */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
                <span>Live Registered</span>
                <Users className="h-4 w-4 text-violet-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  {stats.totalRegistered}
                </span>
                <span className="text-xs text-zinc-400">
                  / {EVENT_CONFIG.maxSeats} capacity
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all"
                  style={{ width: `${Math.max(4, fillPercent)}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
                <span>Hands-On Tracks</span>
                <Sparkles className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white">
                {TRACKS.length} Labs
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                AI Agents, Full-Stack, Cloud & UI/UX
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
                <span>Instant Verification</span>
                <QrCode className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white">
                QR + PDF
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Fast check-in pass & printable certificate
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tracks Section */}
      <section id="tracks" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
              Choose Your Track
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              4 Intensive Hands-On Tracks
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Pick one track when you register. Live seat availability updates
            automatically from EzyForm submissions.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {TRACKS.map((track) => {
            const count = stats.trackCounts[track.title] || 0;
            const left = Math.max(0, track.capacity - count);
            return (
              <div
                key={track.id}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-white/20 hover:bg-white/[0.05]"
              >
                <div
                  className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${track.color}`}
                />
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {track.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400">{track.room}</p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${track.badge}`}
                  >
                    {left} seats left
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {track.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {track.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-zinc-300"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Schedule Section */}
      <section
        id="schedule"
        className="border-y border-white/10 bg-white/[0.015] py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Event Day Timeline
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Full-Day Schedule
            </h2>
          </div>

          <div className="mt-12 space-y-4">
            {SCHEDULE.map((item) => (
              <div
                key={item.time}
                className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0b0b12] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <span className="shrink-0 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-violet-300">
                    {item.time}
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{item.detail}</p>
                  </div>
                </div>
                <span className="w-fit shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Embedded Quick Register CTA Section */}
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950/60 via-[#0d0d16] to-fuchsia-950/40 p-8 sm:p-12">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Direct EzyForm Integration
              </div>
              <h2 className="mt-4 text-3xl font-bold text-white">
                Ready to claim your seat?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Takes less than 60 seconds. Once submitted, your registration
                appears immediately in the Organizer Check-In Dashboard and
                unlocks your QR Pass & Certificate.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500"
              >
                Open Embedded Form
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={EVENT_CONFIG.publicFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Open on EzyForm
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-white sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <h3 className="font-semibold text-white">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#050508] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © 2026 {EVENT_CONFIG.name} • {EVENT_CONFIG.organizer}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/register" className="hover:text-zinc-300">
              Register
            </Link>
            <Link href="/certificate" className="hover:text-zinc-300">
              Certificates
            </Link>
            <Link href="/admin" className="hover:text-zinc-300">
              Admin Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
