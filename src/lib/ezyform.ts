import { EVENT_CONFIG, FIELD_IDS, TRACKS } from "./event-config";

export interface Attendee {
  id: string;
  submittedAt: string;
  fullName: string;
  email: string;
  phone: string;
  university: string;
  studentId: string;
  department: string;
  track: string;
  experience: string;
  tshirtSize: string;
  goals: string;
  checkedIn: boolean;
  isDemo?: boolean;
}

export interface FormStatusInfo {
  id: string;
  title: string;
  effectiveStatus: string;
  acceptingResponses: boolean;
}

function getConfig() {
  const apiUrl = (process.env.EZYFORM_API_URL || "https://ezyform.app").replace(
    /\/+$/,
    ""
  );
  const apiKey = process.env.EZYFORM_API_KEY || "";
  const formId = EVENT_CONFIG.formId;
  return { apiUrl, apiKey, formId };
}

async function ezyFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const { apiUrl, apiKey } = getConfig();
  if (!apiKey) {
    throw new Error("EZYFORM_API_KEY is not configured in environment variables.");
  }
  const res = await fetch(`${apiUrl}/api/v1/agent${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`EzyForm API ${res.status}: ${text || res.statusText}`);
  }

  return res.json() as Promise<T>;
}

function stringifyAnswer(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (Array.isArray(val)) {
    return val.map(stringifyAnswer).filter(Boolean).join(", ");
  }
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.dial === "string") return obj.dial;
    if (typeof obj.title === "string") return obj.title;
    if (typeof obj.label === "string") return obj.label;
    if (typeof obj.value === "string") return obj.value;
    if (typeof obj.number === "string") {
      return obj.countryCode ? `${obj.countryCode} ${obj.number}` : obj.number;
    }
    if (typeof obj.full === "string") return obj.full;
    return JSON.stringify(obj);
  }
  return String(val);
}

function resolveTrackTitle(raw: string): string {
  if (!raw) return "AI & Agents";
  const match = TRACKS.find(
    (t) =>
      t.id.toLowerCase() === raw.toLowerCase() ||
      t.title.toLowerCase() === raw.toLowerCase()
  );
  return match ? match.title : raw;
}

function extractAnswerMap(raw: Record<string, unknown>): Record<string, string> {
  const map: Record<string, string> = {};
  const candidates = [
    raw.Response,
    raw.response,
    raw.data,
    raw.answers,
    raw.responses,
    raw.fields,
    raw.values,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        if (item && typeof item === "object") {
          const rec = item as Record<string, unknown>;
          const key = String(rec.fieldId || rec.id || rec.key || "");
          const val = rec.value ?? rec.answer ?? rec.val ?? rec.data;
          if (key) map[key] = stringifyAnswer(val);
          if (typeof rec.title === "string") {
            map[rec.title.toLowerCase()] = stringifyAnswer(val);
          }
        }
      }
    } else if (typeof candidate === "object") {
      for (const [k, v] of Object.entries(candidate as Record<string, unknown>)) {
        map[k] = stringifyAnswer(v);
      }
    }
  }
  return map;
}

export function normalizeSubmission(raw: Record<string, unknown>): Attendee {
  const answers = extractAnswerMap(raw);
  const pick = (fieldId: string, fallbackKeys: string[] = []): string => {
    if (answers[fieldId]) return answers[fieldId];
    for (const fk of fallbackKeys) {
      if (answers[fk]) return answers[fk];
    }
    return "";
  };

  const id = String(raw.id || raw.submissionId || raw._id || "");
  const submittedAt = String(
    raw.subedAt || raw.crAt || raw.createdAt || raw.submittedAt || new Date().toISOString()
  );
  const checkedIn = Boolean(raw.unlisted === true);

  return {
    id,
    submittedAt,
    fullName: pick(FIELD_IDS.fullName, ["full name", "name"]) || "Unnamed Attendee",
    email: pick(FIELD_IDS.email, ["email address", "email"]),
    phone: pick(FIELD_IDS.phone, ["phone number", "phone"]),
    university: pick(FIELD_IDS.university, ["university / institution", "university"]),
    studentId: pick(FIELD_IDS.studentId, ["student id"]),
    department: pick(FIELD_IDS.department, ["department"]) || "Other",
    track: resolveTrackTitle(
      pick(FIELD_IDS.track, ["which track do you want to join?", "track"])
    ),
    experience: pick(FIELD_IDS.experience, ["experience level"]) || "Beginner",
    tshirtSize: pick(FIELD_IDS.tshirtSize, ["t-shirt size"]) || "M",
    goals: pick(FIELD_IDS.goals, ["what do you hope to learn?"]),
    checkedIn,
  };
}

export async function getFormStatus(): Promise<FormStatusInfo> {
  const { formId } = getConfig();
  const res = await ezyFetch<{ form: Record<string, unknown> }>(
    `/forms/${formId}`
  );
  const f = res.form || {};
  return {
    id: String(f.id || formId),
    title: String(f.title || EVENT_CONFIG.name),
    effectiveStatus: String(f.effectiveStatus || f.status || "open"),
    acceptingResponses: Boolean(f.acceptingResponses ?? true),
  };
}

export async function listAllAttendees(): Promise<Attendee[]> {
  const { formId } = getConfig();
  const all: Attendee[] = [];
  let page = 1;
  const count = 100;

  while (page <= 10) {
    const res = await ezyFetch<{
      submissions: Record<string, unknown>[];
      total: number;
    }>(`/forms/${formId}/submissions?filter=all&page=${page}&count=${count}`);

    const batch = Array.isArray(res.submissions) ? res.submissions : [];
    for (const item of batch) {
      all.push(normalizeSubmission(item));
    }
    if (all.length >= (res.total || 0) || batch.length < count) {
      break;
    }
    page++;
  }

  return all;
}

export async function getAttendeeById(
  submissionId: string
): Promise<Attendee | null> {
  const { formId } = getConfig();
  try {
    const res = await ezyFetch<{ submission?: Record<string, unknown> } & Record<string, unknown>>(
      `/forms/${formId}/submissions/${encodeURIComponent(submissionId)}`
    );
    const raw = (res.submission || res) as Record<string, unknown>;
    if (!raw || !raw.id) return null;
    return normalizeSubmission(raw);
  } catch {
    return null;
  }
}

export async function toggleAttendeeCheckIn(
  submissionId: string
): Promise<{ unlisted: boolean }> {
  const { formId } = getConfig();
  return ezyFetch<{ unlisted: boolean }>(
    `/forms/${formId}/submissions/${encodeURIComponent(submissionId)}/list-toggle`,
    { method: "POST" }
  );
}

export async function createAttendeeRefillLink(
  submissionId: string
): Promise<{ url?: string; refillUrl?: string; link?: string }> {
  const { formId } = getConfig();
  return ezyFetch(
    `/forms/${formId}/submissions/${encodeURIComponent(submissionId)}/refill`,
    { method: "POST", body: JSON.stringify({}) }
  );
}

export async function deleteAttendeeSubmission(
  submissionId: string
): Promise<void> {
  const { formId } = getConfig();
  await ezyFetch(
    `/forms/${formId}/submissions/${encodeURIComponent(submissionId)}`,
    { method: "DELETE" }
  );
}

export async function setFormAccepting(open: boolean): Promise<unknown> {
  const { formId } = getConfig();
  const action = open ? "reopen" : "close";
  return ezyFetch(`/forms/${formId}/${action}`, { method: "POST" });
}

export const DEMO_ATTENDEES: Attendee[] = [
  {
    id: "demo-001",
    submittedAt: "2026-12-04T10:15:00.000Z",
    fullName: "Shafiur Rahman",
    email: "rahman242-35-792@diu.edu.bd",
    phone: "+880 1711-234567",
    university: "Daffodil International University",
    studentId: "242-35-792",
    department: "SWE",
    track: "AI & Agents",
    experience: "Intermediate",
    tshirtSize: "L",
    goals: "Build production AI agents connected to real web apps and APIs.",
    checkedIn: true,
    isDemo: true,
  },
  {
    id: "demo-002",
    submittedAt: "2026-12-04T11:30:00.000Z",
    fullName: "Nusrat Jahan Mim",
    email: "nusrat.cse@diu.edu.bd",
    phone: "+880 1819-887766",
    university: "Daffodil International University",
    studentId: "231-15-410",
    department: "CSE",
    track: "Full-Stack Web",
    experience: "Intermediate",
    tshirtSize: "M",
    goals: "Learn Next.js App Router and deploy my capstone project to Vercel.",
    checkedIn: true,
    isDemo: true,
  },
  {
    id: "demo-003",
    submittedAt: "2026-12-04T13:05:00.000Z",
    fullName: "Tanvir Ahmed",
    email: "tanvir.cloud@buet.ac.bd",
    phone: "+880 1912-334455",
    university: "BUET",
    studentId: "2005042",
    department: "CSE",
    track: "Cloud & DevOps",
    experience: "Advanced",
    tshirtSize: "XL",
    goals: "Automate Docker multi-stage builds and CI/CD observability.",
    checkedIn: false,
    isDemo: true,
  },
  {
    id: "demo-004",
    submittedAt: "2026-12-04T15:20:00.000Z",
    fullName: "Farhana Akter",
    email: "farhana.design@nsu.edu",
    phone: "+880 1677-998877",
    university: "North South University",
    studentId: "2211982",
    department: "MCT",
    track: "UI/UX Design",
    experience: "Beginner",
    tshirtSize: "S",
    goals: "Create a modern design system and hand off cleanly to developers.",
    checkedIn: false,
    isDemo: true,
  },
];
