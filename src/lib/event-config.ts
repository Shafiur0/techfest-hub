export const EVENT_CONFIG = {
  name: "Tech Workshop 2026",
  tagline: "Build. Ship. Innovate.",
  subtitle:
    "A full-day hands-on engineering summit covering AI Agents, Full-Stack Web, Cloud DevOps, and UI/UX Design.",
  date: "December 20, 2026",
  time: "9:30 AM – 5:30 PM (BST)",
  venue: "Auditorium 71, Daffodil Smart City, Ashulia, Dhaka",
  organizer: "TechFest Hub & Student Developers",
  maxSeats: 200,
  formId:
    process.env.EZYFORM_FORM_ID || "0d668792-12db-4858-b9d7-7afb5e20d99b",
  publicFormUrl:
    process.env.NEXT_PUBLIC_EZYFORM_PUBLIC_URL ||
    "https://ezyform.app/0d668792-12db-4858-b9d7-7afb5e20d99b",
} as const;

export const FIELD_IDS = {
  fullName: "2c5929f0-dd88-4bef-97b9-03cb8f93c772",
  email: "cae6c3ad-7652-419d-bb9e-2af80764182a",
  phone: "1d6f821c-c5bb-4769-a3bc-bf4993d17896",
  university: "e2d4793c-946d-4c7b-b441-4c5fe1422712",
  studentId: "cfdc9396-183c-465f-a4b5-5d97b4c4deee",
  department: "8640d28e-ec96-43c1-aad6-e929b449b127",
  track: "75233a0e-3ad1-4e01-8969-50929452fa3d",
  experience: "04a95ad7-7922-4276-9d59-7ea256e6c6f4",
  tshirtSize: "690781b7-a894-4d2b-b8fc-1ae9e3827453",
  goals: "5ac1bebc-c17a-45f5-b69c-2dbfeb13ca17",
  codeOfConduct: "1f42b4aa-1484-49a2-b4c5-6f0ee336f724",
} as const;

export const TRACKS = [
  {
    id: "track-ai",
    title: "AI & Agents",
    shortTitle: "AI & Agents",
    description:
      "Build tool-calling AI agents with LLMs, MCP servers, and real-world automation pipelines.",
    room: "Lab 401",
    capacity: 60,
    color: "from-violet-500 to-fuchsia-500",
    badge: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    topics: ["MCP Protocol", "Tool Calling", "Prompt Engineering", "Agent Workflows"],
  },
  {
    id: "track-web",
    title: "Full-Stack Web",
    shortTitle: "Full-Stack Web",
    description:
      "Master Next.js App Router, Tailwind CSS, REST APIs, and instant zero-downtime Vercel deployments.",
    room: "Lab 402",
    capacity: 60,
    color: "from-sky-500 to-cyan-400",
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    topics: ["Next.js 16", "TypeScript", "API Integration", "Vercel Edge"],
  },
  {
    id: "track-cloud",
    title: "Cloud & DevOps",
    shortTitle: "Cloud & DevOps",
    description:
      "Containerize applications with Docker, automate CI/CD pipelines, and monitor production systems.",
    room: "Lab 403",
    capacity: 40,
    color: "from-emerald-500 to-teal-400",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    topics: ["Docker", "GitHub Actions", "Observability", "Cloud Security"],
  },
  {
    id: "track-design",
    title: "UI/UX Design",
    shortTitle: "UI/UX Design",
    description:
      "Craft scalable design systems in Figma, interactive prototypes, and accessible user experiences.",
    room: "Design Studio",
    capacity: 40,
    color: "from-amber-500 to-orange-500",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    topics: ["Figma Tokens", "Prototyping", "Accessibility", "Design Systems"],
  },
] as const;

export const SCHEDULE = [
  {
    time: "09:30 AM",
    title: "Registration & QR Check-in",
    detail: "Collect your badge, workshop swag kit, and T-shirt at the main lobby.",
    tag: "Check-in",
  },
  {
    time: "10:15 AM",
    title: "Opening Keynote: Building with AI Agents",
    detail: "Live demo of connecting forms, APIs, and coding assistants into real products.",
    tag: "Keynote",
  },
  {
    time: "11:15 AM",
    title: "Hands-On Track Workshops (Session 1)",
    detail: "Split into your chosen track lab to build the core project from scratch.",
    tag: "Workshop",
  },
  {
    time: "01:15 PM",
    title: "Lunch, Networking & Booth Showcase",
    detail: "Meet mentors, recruiters, and fellow builders over lunch.",
    tag: "Break",
  },
  {
    time: "02:30 PM",
    title: "Hands-On Track Workshops (Session 2)",
    detail: "Deploy your project live, wire up APIs, and prepare for lightning demos.",
    tag: "Workshop",
  },
  {
    time: "04:30 PM",
    title: "Project Demos, Awards & Certificates",
    detail: "Top projects demo on stage. Digital certificates unlock instantly upon check-in.",
    tag: "Closing",
  },
] as const;

export const FAQS = [
  {
    q: "Is the workshop free to attend?",
    a: "Yes! Registration is completely free for students and developers, including lunch, a workshop T-shirt, and a verified digital certificate.",
  },
  {
    q: "What should I bring on event day?",
    a: "Bring your laptop, charger, and your student ID or digital QR pass from this portal for fast check-in.",
  },
  {
    q: "How do I get my certificate?",
    a: "Once you check in at the entrance, visit the Get Certificate page, enter your registered email or student ID, and download your verified PDF/PNG certificate.",
  },
  {
    q: "Can I update my track or T-shirt size after registering?",
    a: "Yes — contact an organizer and they can send you a one-click EzyForm refill link to update your registration details.",
  },
] as const;
