<div align="center">

# TechFest Hub 2026

### Full-Stack Event & Workshop Management Platform Powered by EzyForm & Next.js

[![Live Demo](https://img.shields.io/badge/Live%20Site-techfest--hub.vercel.app-7C3AED?style=for-the-badge&logo=vercel&logoColor=white)](https://techfest-hub.vercel.app)
[![Live Form](https://img.shields.io/badge/Registration%20Form-EzyForm-059669?style=for-the-badge)](https://ezyform.app/0d668792-12db-4858-b9d7-7afb5e20d99b)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

**Zero-database, serverless event platform** — public event landing page with live seat counters, embedded EzyForm registration, organizer check-in command center, refill links, CSV export, scannable QR entry passes, and instant HD PNG/PDF certificates.

[Live Website](https://techfest-hub.vercel.app) · [Register Page](https://techfest-hub.vercel.app/register) · [Certificate Portal](https://techfest-hub.vercel.app/certificate) · [Organizer Dashboard](https://techfest-hub.vercel.app/admin)

</div>

---

## Screenshots

### 1. Public Event Landing Page (Live Seat & Track Counters)
![TechFest Hub Homepage](./docs/screenshots/home.png)

### 2. Embedded Live EzyForm Registration
![Embedded Registration Form](./docs/screenshots/register.png)

### 3. Organizer Command Center (Live Check-In, Analytics, Refill Links & CSV)
![Organizer Admin Dashboard](./docs/screenshots/admin.png)

### 4. Verified Certificate of Participation (HD PNG & Print-Ready PDF)
![Certificate of Participation](./docs/screenshots/certificate.png)

### 5. Scannable QR Digital Entry Pass
![QR Digital Entry Pass](./docs/screenshots/pass.png)

---

## System Architecture

TechFest Hub uses **EzyForm** as a zero-maintenance cloud backend for form schema, submissions, persistent check-in state (`list-toggle`), refill links, and live open/close controls — keeping the Next.js application completely stateless and instantly deployable to Vercel.

```mermaid
flowchart TB
    subgraph Client["User & Organizer Browsers"]
        Public["Public Visitor\n(/ & /register)"]
        Attendee["Registered Attendee\n(/certificate & /certificate/[id])"]
        Organizer["Event Organizer\n(/admin)"]
    end

    subgraph Vercel["Next.js 16 App Router (Vercel Serverless)"]
        direction TB
        Pages["Server & Client Pages\n• Live SSR Overview\n• Embedded Form Page\n• Admin Command Center\n• Canvas PNG + QR Pass Engine"]
        API["Protected & Public API Routes\n• GET /api/stats\n• POST/DELETE /api/admin/auth\n• GET /api/admin/submissions\n• POST /api/admin/submissions/[id]/checkin\n• POST /api/admin/submissions/[id]/refill\n• DELETE /api/admin/submissions/[id]\n• POST /api/admin/form-status\n• GET /api/certificate/lookup"]
        Auth["HMAC-SHA256 Cookie Auth\n(HTTP-Only Session)"]
        Lib["EzyForm Client & Normalizer\n(src/lib/ezyform.ts)"]
    end

    subgraph EzyForm["EzyForm Cloud Platform"]
        PublicForm["Public Form UI\nezyform.app/:formId"]
        RestAPI["EzyForm Agent REST API\n/api/v1/agent/forms/:formId/*"]
        CloudDB[("EzyForm Cloud Store\n• Submissions (Response JSON)\n• Check-In State (unlisted flag)\n• Form Open/Close Status")]
    end

    Public -->|"Views live seat counts"| Pages
    Public -->|"Submits registration (iframe)"| PublicForm
    PublicForm --> CloudDB

    Attendee -->|"Email / Student ID lookup"| API
    Attendee -->|"Generates QR + HD PNG/PDF"| Pages

    Organizer -->|"Password login"| Auth
    Organizer -->|"Check-in, Refill, Export CSV, Open/Close"| API
    Auth -.->|"Verifies session cookie"| API

    Pages --> Lib
    API --> Lib
    Lib -->|"Bearer ezyform_live_..."| RestAPI
    RestAPI <--> CloudDB
```

---

## End-to-End Event Lifecycle

```mermaid
sequenceDiagram
    actor Attendee
    participant Site as TechFest Hub (Vercel)
    participant EzyForm as EzyForm Cloud API
    actor Organizer

    Attendee->>Site: Opens /register (embedded EzyForm)
    Attendee->>EzyForm: Submits registration form
    EzyForm-->>Attendee: Confirmation screen ("You're registered!")

    Organizer->>Site: Logs into /admin
    Site->>EzyForm: GET /forms/:id/submissions?filter=all
    EzyForm-->>Site: Normalized attendee list + live counts
    Organizer->>Site: Clicks "Check In" at venue gate
    Site->>EzyForm: POST /submissions/:subId/list-toggle
    EzyForm-->>Site: Check-in persisted (unlisted: true)

    Attendee->>Site: Visits /certificate & enters Email / Student ID
    Site->>EzyForm: Matches registration record
    Site-->>Attendee: Renders QR Entry Pass + HD PNG/PDF Certificate
```

---

## Key Features

| Area | Features |
| :--- | :--- |
| **Public Event Site (`/`)** | Live seat availability bar, real-time remaining seats per track, full-day schedule timeline, FAQ, and mobile-responsive midnight glass UI. |
| **Registration (`/register`)** | Embedded EzyForm with live Open/Closed status badge and direct EzyForm fallback link. |
| **Organizer Dashboard (`/admin`)** | HMAC-signed cookie auth, real-time search & filters (track / check-in status), **persistent check-in**, one-click **EzyForm Refill Links**, **Open/Close registration toggle**, T-shirt inventory summary, track progress bars, **CSV export**, and a built-in **Demo Preview** mode. |
| **Pass & Certificate (`/certificate`)** | Self-service lookup by Email or Student ID, scannable **QR Digital Entry Pass**, and luxury **Certificate of Participation** with client-side **1600×1130 PNG download** and dedicated `@media print` PDF layout. |
| **AI Agent Ready** | Form structure and submissions are 100% manageable via EzyForm MCP from Claude Desktop or Antigravity. |

---

## API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/stats` | Public | Live registered count, remaining seats, track distribution, and open/closed status (no PII). |
| `GET` | `/api/certificate/lookup?q=...` | Public | Looks up an attendee by registered email or Student ID and returns non-sensitive pass/certificate metadata. |
| `POST` | `/api/admin/auth` | Public | Validates `ADMIN_PASSWORD` and issues an `HttpOnly` HMAC-SHA256 session cookie. |
| `DELETE` | `/api/admin/auth` | Public | Clears the organizer session cookie. |
| `GET` | `/api/admin/submissions` | Admin | Fetches all live EzyForm submissions (paginated) and form metadata. |
| `POST` | `/api/admin/submissions/[id]/checkin` | Admin | Persistently toggles check-in status via EzyForm `list-toggle`. |
| `POST` | `/api/admin/submissions/[id]/refill` | Admin | Generates a one-time EzyForm refill URL so an attendee can edit their registration. |
| `DELETE` | `/api/admin/submissions/[id]` | Admin | Permanently deletes a submission from EzyForm. |
| `POST` | `/api/admin/form-status` | Admin | Opens or closes the live EzyForm registration form (`{ "open": true \| false }`). |

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Server & Client Components)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4 + Lucide Icons
- **Form & Cloud Data Backend:** EzyForm Agent REST API + MCP
- **QR & Certificate Engine:** `qrcode` + HTML5 Canvas PNG renderer + CSS `@media print`
- **Hosting:** Vercel

---

## Project Structure

```text
techfest-hub/
├── docs/
│   └── screenshots/                # Live production screenshots
├── src/
│   ├── app/
│   │   ├── admin/page.tsx          # Organizer command center
│   │   ├── api/                    # Serverless API routes proxying EzyForm
│   │   ├── certificate/
│   │   │   ├── page.tsx            # Attendee email / student ID lookup
│   │   │   └── [id]/page.tsx       # Verified certificate & QR entry pass
│   │   ├── register/page.tsx       # Embedded EzyForm registration page
│   │   ├── globals.css             # Midnight theme & print PDF rules
│   │   ├── layout.tsx              # Root layout & Plus Jakarta Sans font
│   │   └── page.tsx                # Public event landing page
│   ├── components/
│   │   ├── AdminDashboard.tsx      # Interactive organizer dashboard
│   │   ├── CertificateView.tsx     # QR pass + Canvas PNG certificate
│   │   └── Navbar.tsx              # Responsive navigation bar
│   └── lib/
│       ├── admin-auth.ts           # HMAC-SHA256 cookie session helpers
│       ├── event-config.ts         # Event metadata, tracks, schedule & field UUIDs
│       └── ezyform.ts              # EzyForm REST API client & response normalizer
├── .env.example                    # Environment variable template
└── package.json
```

---

## Local Setup & Deployment

### 1. Clone & Install

```bash
git clone https://github.com/Shafiur0/techfest-hub.git
cd techfest-hub
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your EzyForm credentials:

```env
EZYFORM_API_URL=https://ezyform.app
EZYFORM_API_KEY=ezyform_live_YOUR_KEY_HERE
EZYFORM_FORM_ID=0d668792-12db-4858-b9d7-7afb5e20d99b
NEXT_PUBLIC_EZYFORM_PUBLIC_URL=https://ezyform.app/0d668792-12db-4858-b9d7-7afb5e20d99b
ADMIN_PASSWORD=your_strong_organizer_password
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Deploy to Vercel

```bash
vercel link
vercel env add EZYFORM_API_URL production
vercel env add EZYFORM_API_KEY production
vercel env add EZYFORM_FORM_ID production
vercel env add NEXT_PUBLIC_EZYFORM_PUBLIC_URL production
vercel env add ADMIN_PASSWORD production
vercel deploy --prod
```

---

## License

MIT — built for university workshops, tech fests, and developer communities.
