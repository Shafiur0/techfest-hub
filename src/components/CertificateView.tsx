"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Download,
  MapPin,
  Printer,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { EVENT_CONFIG, TRACKS } from "@/lib/event-config";
import type { Attendee } from "@/lib/ezyform";

export default function CertificateView({ attendee }: { attendee: Attendee }) {
  const [tab, setTab] = useState<"certificate" | "pass">("certificate");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const trackMeta = TRACKS.find((t) => t.title === attendee.track) || TRACKS[0];
  const certCode = `TF26-${attendee.id.slice(0, 8).toUpperCase()}`;

  useEffect(() => {
    const verifyUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://ezyform.app/${EVENT_CONFIG.formId}`;
    QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 1,
      color: { dark: "#0b0b12", light: "#ffffff" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [attendee.id]);

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1130;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 1600, 1130);
    bg.addColorStop(0, "#090912");
    bg.addColorStop(0.5, "#110d24");
    bg.addColorStop(1, "#090912");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1600, 1130);

    // Outer & inner decorative borders
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 1504, 1034);
    ctx.strokeStyle = "rgba(167, 139, 250, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(66, 66, 1468, 998);

    // Header
    ctx.fillStyle = "#c4b5fd";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(EVENT_CONFIG.name.toUpperCase(), 800, 155);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 58px Georgia, serif";
    ctx.fillText("Certificate of Participation", 800, 240);

    ctx.fillStyle = "#a1a1aa";
    ctx.font = "400 26px system-ui, sans-serif";
    ctx.fillText("This is proudly presented to", 800, 325);

    // Attendee Name
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 72px system-ui, sans-serif";
    ctx.fillText(attendee.fullName, 800, 430);

    // Underline
    ctx.strokeStyle = "#7c3aed";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(430, 462);
    ctx.lineTo(1170, 462);
    ctx.stroke();

    // Institution & Track
    ctx.fillStyle = "#d4d4d8";
    ctx.font = "500 26px system-ui, sans-serif";
    const subline = [attendee.university, attendee.department]
      .filter(Boolean)
      .join(" • ");
    if (subline) ctx.fillText(subline, 800, 520);

    ctx.fillStyle = "#a1a1aa";
    ctx.font = "400 24px system-ui, sans-serif";
    ctx.fillText(
      `for actively participating in the ${attendee.track} Track workshop`,
      800,
      585
    );
    ctx.fillText(
      `held on ${EVENT_CONFIG.date} at ${EVENT_CONFIG.venue}.`,
      800,
      625
    );

    // Signatures
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 880);
    ctx.lineTo(540, 880);
    ctx.moveTo(1060, 880);
    ctx.lineTo(1380, 880);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText("Workshop Chair", 380, 918);
    ctx.fillText("Lead Organizer", 1220, 918);

    ctx.fillStyle = "#71717a";
    ctx.font = "400 18px system-ui, sans-serif";
    ctx.fillText(EVENT_CONFIG.organizer, 380, 948);
    ctx.fillText(`Verified ID: ${certCode}`, 1220, 948);

    const finalize = () => {
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${attendee.fullName.replace(/\s+/g, "_")}_Certificate.png`;
      a.click();
    };

    if (qrDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(732, 760, 136, 136);
        ctx.drawImage(img, 740, 768, 120, 120);
        finalize();
      };
      img.onerror = finalize;
      img.src = qrDataUrl;
    } else {
      finalize();
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Controls (hidden when printing) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/certificate"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Lookup Another
          </Link>

          <div className="inline-flex rounded-xl border border-white/10 bg-[#0b0b12] p-1">
            <button
              type="button"
              onClick={() => setTab("certificate")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === "certificate"
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Certificate
            </button>
            <button
              type="button"
              onClick={() => setTab("pass")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === "pass"
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <QrCode className="h-3.5 w-3.5" />
              QR Entry Pass
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {tab === "certificate" && (
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/20"
            >
              <Download className="h-3.5 w-3.5" />
              Download PNG
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {attendee.isDemo && (
        <div className="no-print mb-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          Showing a <strong>Demo Preview</strong> certificate. Register on the{" "}
          <Link href="/register" className="underline">
            Registration Page
          </Link>{" "}
          to generate your own live certificate!
        </div>
      )}

      {tab === "certificate" ? (
        /* Luxury Printable Certificate */
        <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/50 bg-gradient-to-br from-[#0b0a14] via-[#130f26] to-[#090910] p-8 shadow-2xl sm:p-14">
          {/* Inner decorative frame */}
          <div className="pointer-events-none absolute inset-4 rounded-2xl border border-violet-400/25" />

          {/* Corner accents */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative z-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              <Award className="h-3.5 w-3.5" />
              {EVENT_CONFIG.name}
            </div>

            <h2 className="mt-6 font-serif text-3xl font-bold tracking-tight text-amber-300 sm:text-5xl">
              Certificate of Participation
            </h2>

            <p className="mt-6 text-sm uppercase tracking-widest text-zinc-400">
              This is proudly presented to
            </p>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {attendee.fullName}
            </h1>

            <div className="mx-auto mt-4 h-0.5 w-64 bg-gradient-to-r from-transparent via-violet-500 to-transparent" />

            {(attendee.university || attendee.department) && (
              <p className="mt-4 text-sm font-medium text-zinc-300">
                {[attendee.university, attendee.department]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            )}

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              for actively participating in the{" "}
              <span className="font-semibold text-violet-300">
                {attendee.track}
              </span>{" "}
              hands-on engineering track at {EVENT_CONFIG.name}, held on{" "}
              <span className="text-zinc-200">{EVENT_CONFIG.date}</span> at{" "}
              {EVENT_CONFIG.venue}.
            </p>

            {/* Footer with Signatures & QR */}
            <div className="mt-12 grid grid-cols-1 items-end gap-8 pt-6 sm:grid-cols-3">
              <div className="text-center">
                <p className="font-serif text-lg italic text-zinc-300">
                  TechFest Committee
                </p>
                <div className="mx-auto mt-2 h-px w-44 bg-white/20" />
                <p className="mt-2 text-xs font-semibold text-white">
                  Workshop Chair
                </p>
                <p className="text-[11px] text-zinc-500">
                  {EVENT_CONFIG.organizer}
                </p>
              </div>

              <div className="flex flex-col items-center">
                {qrDataUrl && (
                  <div className="rounded-xl bg-white p-2 shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrDataUrl}
                      alt="Verification QR Code"
                      className="h-24 w-24"
                    />
                  </div>
                )}
                <span className="mt-2 font-mono text-[11px] text-zinc-400">
                  ID: {certCode}
                </span>
              </div>

              <div className="text-center">
                <p className="font-serif text-lg italic text-zinc-300">
                  Verified via EzyForm
                </p>
                <div className="mx-auto mt-2 h-px w-44 bg-white/20" />
                <p className="mt-2 text-xs font-semibold text-white">
                  Program Director
                </p>
                <p className="text-[11px] text-zinc-500">{EVENT_CONFIG.date}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Digital QR Entry Pass */
        <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b12] shadow-2xl">
          <div className={`h-3 w-full bg-gradient-to-r ${trackMeta.color}`} />
          <div className="p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
                Official Entry Pass
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  attendee.checkedIn
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {attendee.checkedIn ? "Checked In" : "Registered"}
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold text-white">
              {attendee.fullName}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {attendee.university || EVENT_CONFIG.name}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs">
              <div>
                <span className="text-zinc-500">Track</span>
                <p className="mt-0.5 font-semibold text-white">
                  {attendee.track}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Lab / Room</span>
                <p className="mt-0.5 font-semibold text-white">
                  {trackMeta.room}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Student ID</span>
                <p className="mt-0.5 font-mono font-semibold text-zinc-200">
                  {attendee.studentId || "N/A"}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">T-Shirt Size</span>
                <p className="mt-0.5 font-semibold text-zinc-200">
                  {attendee.tshirtSize}
                </p>
              </div>
            </div>

            {/* QR Section */}
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-white/15 bg-black/30 p-5">
              {qrDataUrl && (
                <div className="rounded-2xl bg-white p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt="Attendee Pass QR"
                    className="h-44 w-44"
                  />
                </div>
              )}
              <p className="mt-3 font-mono text-xs text-zinc-400">{certCode}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified EzyForm Registration
              </p>
            </div>

            <div className="mt-5 space-y-1.5 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-violet-400" />
                {EVENT_CONFIG.date} • {EVENT_CONFIG.time}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-fuchsia-400" />
                {EVENT_CONFIG.venue}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
