# ID Mkononi - Lost & Found ID Platform

A platform for Kenyans to report and search for lost identification documents (National ID, Driver's License, Passport, etc.) with AI-powered verification.

## Features

- **Report Found ID**: Upload front/back photos of found IDs, AI extracts text and facial data
- **Search Lost ID**: Privacy-protected search with masked results
- **AI Face Verification**: Selfie-based face matching against ID photos using Google Gemini
- **Verification Workflow**: Requesters submit verification, finders approve/reject
- **Email Notifications**: Automated emails via Resend when verification requested
- **Secure & Private**: Row-level security, masked search results, signed URLs for photos

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: shadcn/ui + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **AI**: Google Gemini 1.5 Flash (document scanning + face matching)
- **Email**: Resend
- **Deployment**: Vercel (frontend) + Supabase (backend)

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Google AI Studio API key (for Gemini)
- Resend API key (for emails)

### Local Development

1. **Clone and install**
```bash
git clone <YOUR_GIT_URL>
cd ID-Mkononi
npm install
```

2. **Environment variables**
Create `.env` file:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
VITE_SUPABASE_PROJECT_ID=your_supabase_project_ref
```

3. **Supabase Setup**
```bash
# Link to your Supabase project
npx supabase link --project-ref YOUR_PROJECT_REF

# Push migrations
npx supabase db push

# Deploy Edge Functions
npx supabase functions deploy scan-id match-face notify-verification-request
```

4. **Set Supabase Secrets** (for Edge Functions)
```bash
npx supabase secrets set GEMINI_API_KEY=your_gemini_key RESEND_API_KEY=your_resend_key SITE_URL=http://localhost:8080
```

5. **Start development server**
```bash
npm run dev
```

### Required Supabase Secrets

| Secret | Description | Get From |
|--------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | https://aistudio.google.com/apikey |
| `RESEND_API_KEY` | Resend email API key | https://resend.com/api-keys |
| `SITE_URL` | Your app URL (e.g., http://localhost:8080) | Local: http://localhost:8080 |

### Database Schema

Key tables:
- `found_ids` - Reported found ID documents
- `verification_requests` - Verification requests with status
- `search_logs` - Audit trail for searches
- `profiles` - User profile info

### Edge Functions

| Function | Purpose | AI Model |
|----------|---------|----------|
| `scan-id` | Extract text + face data from ID photos | Gemini 1.5 Flash |
| `match-face` | Compare selfie with ID photo | Gemini 1.5 Flash |
| `notify-verification-request` | Send email to finder | Resend |

## Deployment

### Vercel (Frontend)

1. Connect GitHub repo to Vercel
2. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`
3. Deploy

### Supabase (Backend)

Migrations and Edge Functions are managed via Supabase CLI.

## Security Features

- Row Level Security (RLS) on all tables
- Signed URLs for photo access (5 min expiry)
- Masked search results (names/numbers partially hidden)
- XSS protection via input validation triggers
- Service role key only used in Edge Functions
- Auth required for all sensitive operations

## License

MIT