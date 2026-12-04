"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Award, ArrowRight, QrCode, Search, Sparkles } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/event-config";

export default function CertificateLookupPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runLookup = async (value: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/certificate/lookup?q=${encodeURIComponent(value.trim())}`
      );
      const data = await res.json();
      if (!res.ok || !data.found) {
        setError(
          data.error ||
            "No registration found. Check your email or register first."
        );
        return;
      }
      router.push(`/certificate/${encodeURIComponent(data.attendee.id)}`);
    } catch {
      setError("Lookup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    runLookup(query);
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-2xl flex-col items-center justify-center px-4 py-16">
      <div className="w-full rounded-3xl border border-white/10 bg-[#0b0b12] p-8 shadow-2xl sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/20 to-violet-500/20 border border-amber-400/30">
          <Award className="h-7 w-7 text-amber-300" />
        </div>

        <h1 className="mt-5 text-center text-2xl font-bold text-white sm:text-3xl">
          Digital Pass & Certificate Portal
        </h1>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Enter the email address or Student ID you used to register for{" "}
          <span className="text-zinc-200">{EVENT_CONFIG.name}</span>.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. you@diu.edu.bd or 242-35-792"
              required
              className="w-full rounded-xl border border-white/15 bg-black/40 py-3.5 pl-11 pr-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 disabled:opacity-50"
          >
            {loading ? "Searching EzyForm..." : "Find My Pass & Certificate"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
            <div>
              <p className="text-xs font-semibold text-white">QR Entry Pass</p>
              <p className="mt-0.5 text-xs text-zinc-400">
                Show at the venue gate for instant check-in.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="text-xs font-semibold text-white">
                Verified Certificate
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                Download as crisp PNG or print to PDF anytime.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => runLookup("rahman242-35-792@diu.edu.bd")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Preview sample certificate (Demo)
          </button>
        </div>
      </div>
    </div>
  );
}
