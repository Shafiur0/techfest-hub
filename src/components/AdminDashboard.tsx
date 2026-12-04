"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Lock,
  LogOut,
  Power,
  RefreshCw,
  Search,
  Shirt,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { EVENT_CONFIG, TRACKS } from "@/lib/event-config";
import type { Attendee, FormStatusInfo } from "@/lib/ezyform";
import { DEMO_ATTENDEES } from "@/lib/ezyform";

export default function AdminDashboard({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [formInfo, setFormInfo] = useState<FormStatusInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useDemo, setUseDemo] = useState(false);
  const [demoData, setDemoData] = useState<Attendee[]>(DEMO_ATTENDEES);

  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "CHECKED" | "PENDING">("ALL");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [togglingForm, setTogglingForm] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/submissions", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch data");
      setAttendees(data.attendees || []);
      setFormInfo(data.form || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      fetchSubmissions();
    }
  }, [authed, fetchSubmissions]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setAuthError(d.error || "Wrong password");
        return;
      }
      setPassword("");
      setAuthed(true);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
    setAttendees([]);
  };

  const activeList = useDemo ? demoData : attendees;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeList.filter((a) => {
      if (trackFilter !== "ALL" && a.track !== trackFilter) return false;
      if (statusFilter === "CHECKED" && !a.checkedIn) return false;
      if (statusFilter === "PENDING" && a.checkedIn) return false;
      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.studentId.toLowerCase().includes(q) ||
        a.university.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q)
      );
    });
  }, [activeList, search, trackFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = activeList.length;
    const checkedIn = activeList.filter((a) => a.checkedIn).length;
    const trackCounts: Record<string, number> = {};
    for (const t of TRACKS) trackCounts[t.title] = 0;
    const shirtCounts: Record<string, number> = {
      S: 0,
      M: 0,
      L: 0,
      XL: 0,
      XXL: 0,
    };
    for (const a of activeList) {
      trackCounts[a.track] = (trackCounts[a.track] || 0) + 1;
      if (a.tshirtSize) {
        shirtCounts[a.tshirtSize] = (shirtCounts[a.tshirtSize] || 0) + 1;
      }
    }
    return { total, checkedIn, trackCounts, shirtCounts };
  }, [activeList]);

  const handleToggleCheckIn = async (attendee: Attendee) => {
    if (attendee.isDemo) {
      setDemoData((prev) =>
        prev.map((a) =>
          a.id === attendee.id ? { ...a, checkedIn: !a.checkedIn } : a
        )
      );
      showToast(
        `${attendee.fullName} marked as ${
          !attendee.checkedIn ? "Checked In" : "Pending"
        } (Demo)`
      );
      return;
    }

    setBusyId(attendee.id);
    try {
      const res = await fetch(
        `/api/admin/submissions/${encodeURIComponent(attendee.id)}/checkin`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check-in failed");
      setAttendees((prev) =>
        prev.map((a) =>
          a.id === attendee.id ? { ...a, checkedIn: data.checkedIn } : a
        )
      );
      showToast(
        `${attendee.fullName} ${
          data.checkedIn ? "checked in!" : "check-in undone"
        }`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update check-in");
    } finally {
      setBusyId(null);
    }
  };

  const handleRefillLink = async (attendee: Attendee) => {
    if (attendee.isDemo) {
      showToast("Refill links work on live EzyForm submissions.");
      return;
    }
    setBusyId(attendee.id);
    try {
      const res = await fetch(
        `/api/admin/submissions/${encodeURIComponent(attendee.id)}/refill`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create refill link");
      if (data.url) {
        await navigator.clipboard.writeText(data.url).catch(() => {});
        showToast(`Refill link copied: ${data.url}`);
      } else {
        showToast("Refill link created.");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Refill link failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (attendee: Attendee) => {
    if (!confirm(`Delete registration for ${attendee.fullName}?`)) return;
    if (attendee.isDemo) {
      setDemoData((prev) => prev.filter((a) => a.id !== attendee.id));
      showToast(`Removed ${attendee.fullName} (Demo)`);
      return;
    }
    setBusyId(attendee.id);
    try {
      const res = await fetch(
        `/api/admin/submissions/${encodeURIComponent(attendee.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Delete failed");
      }
      setAttendees((prev) => prev.filter((a) => a.id !== attendee.id));
      showToast(`Deleted ${attendee.fullName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFormOpen = async () => {
    if (!formInfo) return;
    setTogglingForm(true);
    const nextOpen = !formInfo.acceptingResponses;
    try {
      const res = await fetch("/api/admin/form-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ open: nextOpen }),
      });
      if (!res.ok) throw new Error("Could not change form status");
      setFormInfo({ ...formInfo, acceptingResponses: nextOpen });
      showToast(
        nextOpen
          ? "EzyForm registrations REOPENED!"
          : "EzyForm registrations CLOSED."
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Status toggle failed");
    } finally {
      setTogglingForm(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Full Name",
      "Email",
      "Phone",
      "University",
      "Student ID",
      "Department",
      "Track",
      "Experience",
      "T-Shirt",
      "Checked In",
      "Submitted At",
    ];
    const escape = (v: string) => `"${String(v || "").replace(/"/g, '""')}"`;
    const rows = filtered.map((a) =>
      [
        a.id,
        a.fullName,
        a.email,
        a.phone,
        a.university,
        a.studentId,
        a.department,
        a.track,
        a.experience,
        a.tshirtSize,
        a.checkedIn ? "Yes" : "No",
        a.submittedAt,
      ]
        .map(escape)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tech-workshop-2026-attendees.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!authed) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md items-center justify-center px-4">
        <div className="w-full rounded-3xl border border-white/10 bg-[#0b0b12] p-8 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-400">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-center text-2xl font-bold text-white">
            Organizer Dashboard
          </h1>
          <p className="mt-2 text-center text-sm text-zinc-400">
            Sign in to view live EzyForm registrations, check in attendees, and
            manage passes.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter organizer password"
                required
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-rose-400">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
            >
              {authLoading ? "Verifying..." : "Unlock Dashboard"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-zinc-500">
            Local default password:{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-zinc-300">
              techfest2026
            </code>
          </p>
        </div>
      </div>
    );
  }

  const checkInRate =
    stats.total > 0 ? Math.round((stats.checkedIn / stats.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-violet-500/40 bg-[#12121f] px-4 py-3 text-sm font-medium text-white shadow-2xl">
          <Check className="h-4 w-4 text-emerald-400" />
          <span className="max-w-md truncate">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Organizer Command Center
            </h1>
            {useDemo ? (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                Demo Preview
              </span>
            ) : (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                Live EzyForm
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            {EVENT_CONFIG.name} • Real-time registrations, check-in & refill
            management
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setUseDemo((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              useDemo
                ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {useDemo ? "Switch to Live Data" : "Preview Demo Data"}
          </button>

          {formInfo && (
            <button
              type="button"
              onClick={handleToggleFormOpen}
              disabled={togglingForm}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                formInfo.acceptingResponses
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              {formInfo.acceptingResponses ? "Form Open" : "Form Closed"}
            </button>
          )}

          <button
            type="button"
            onClick={fetchSubmissions}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0b0b12] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Registered</span>
            <Users className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{stats.total}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {Math.max(0, EVENT_CONFIG.maxSeats - stats.total)} seats remaining
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0b0b12] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Checked In</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-3xl font-bold text-white">{stats.checkedIn}</p>
            <span className="text-xs font-semibold text-emerald-400">
              {checkInRate}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${checkInRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0b0b12] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Pending Arrival</span>
            <Circle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">
            {stats.total - stats.checkedIn}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Awaiting entrance scan</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0b0b12] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>T-Shirt Inventory</span>
            <Shirt className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(stats.shirtCounts).map(([size, count]) => (
              <span
                key={size}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs font-medium text-zinc-300"
              >
                {size}: <strong className="text-white">{count}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Track Distribution */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-[#0b0b12] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Track Breakdown
          </h2>
          <a
            href={EVENT_CONFIG.publicFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
          >
            Open Live Form
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map((t) => {
            const count = stats.trackCounts[t.title] || 0;
            const pct = Math.min(100, Math.round((count / t.capacity) * 100));
            return (
              <div
                key={t.id}
                className="rounded-xl border border-white/10 bg-black/30 p-3.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{t.title}</span>
                  <span className="text-zinc-400">
                    {count}/{t.capacity}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${t.color}`}
                    style={{ width: `${Math.max(count > 0 ? 6 : 0, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, student ID, university..."
            className="w-full rounded-xl border border-white/15 bg-[#0b0b12] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2.5 text-xs font-medium text-zinc-200 outline-none"
          >
            <option value="ALL">All Tracks</option>
            {TRACKS.map((t) => (
              <option key={t.id} value={t.title}>
                {t.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | "CHECKED" | "PENDING")
            }
            className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2.5 text-xs font-medium text-zinc-200 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="CHECKED">Checked In</option>
            <option value="PENDING">Pending</option>
          </select>
        </div>
      </div>

      {/* Attendee Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b12]">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-zinc-600" />
            <h3 className="mt-4 text-base font-semibold text-white">
              {activeList.length === 0
                ? "No live registrations yet"
                : "No attendees match your filter"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
              {activeList.length === 0
                ? "Share your registration page or click Preview Demo Data above to test check-in, refill links, CSV export, and certificates right now."
                : "Try clearing your search or track filter."}
            </p>
            {activeList.length === 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setUseDemo(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Load Demo Attendees
                </button>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Open Registration Form
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-5 py-3.5">Attendee</th>
                  <th className="px-5 py-3.5">Institution</th>
                  <th className="px-5 py-3.5">Track & Shirt</th>
                  <th className="px-5 py-3.5">Check-In</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">
                        {a.fullName}
                      </div>
                      <div className="text-xs text-zinc-400">{a.email}</div>
                      {a.phone && (
                        <div className="text-xs text-zinc-500">{a.phone}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-zinc-200">{a.university || "—"}</div>
                      <div className="text-xs text-zinc-400">
                        {a.department}
                        {a.studentId ? ` • ID: ${a.studentId}` : ""}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-200">
                        {a.track}
                      </span>
                      <div className="mt-1 text-xs text-zinc-400">
                        {a.experience} • Size {a.tshirtSize}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={busyId === a.id}
                        onClick={() => handleToggleCheckIn(a)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          a.checkedIn
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "border-white/15 bg-white/5 text-zinc-300 hover:border-violet-500/50 hover:text-white"
                        }`}
                      >
                        {a.checkedIn ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Checked In
                          </>
                        ) : (
                          <>
                            <Circle className="h-3.5 w-3.5" />
                            Check In
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          href={`/certificate/${encodeURIComponent(a.id)}`}
                          title="Open Pass & Certificate"
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                        >
                          <Award className="h-3.5 w-3.5" />
                          Cert
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === a.id}
                          onClick={() => handleRefillLink(a)}
                          title="Copy EzyForm Refill Link"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === a.id}
                          onClick={() => handleDelete(a)}
                          title="Delete Submission"
                          className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
