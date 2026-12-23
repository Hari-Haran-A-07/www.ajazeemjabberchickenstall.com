# AJ AZEEM JABBAR CHICKEN MUTTON STALL

Enterprise meat retail, traditional **நாட்டுக்கோழி**, wholesale automation, home delivery, and 15-module administration platform built for **AJ AZEEM JABBAR CHICKEN MUTTON STALL**, Salamangalam, Tamil Nadu 601301.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS v4, GSAP ScrollTrigger, Framer Motion, Lucide Icons
- **Backend**: Next.js API Route Handlers (REST) with server-side validation, security headers, and CSV exports
- **Database**: Prisma ORM (SQLite for local development; PostgreSQL-ready for Vercel / cloud deployment)

## Local Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   Update `ADMIN_SESSION_SECRET` and `ADMIN_DEFAULT_PASSWORD` before production deployment.

3. Initialize database and seed initial stall settings & products:
   ```bash
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. *(Optional)* Place your high-definition opening video at:
   `public/videos/Rooster_slicing_raw_chicken_meat_c28c6e8d_1080p.mp4`
   When present, the cinematic intro plays the native `.mp4`; otherwise it renders the synchronized rooster-and-cutting-board visual sequence.

5. Start development server or run verification checks:
   ```bash
   npm run dev
   npm run test:unit
   npm run build
   ```

## Vercel & Production Deployment
1. Provision a hosted PostgreSQL database (Vercel Postgres, Neon, or Supabase).
2. In `prisma/schema.prisma`, set `provider = "postgresql"`.
3. Configure Vercel Environment Variables:
   - `DATABASE_URL`
   - `ADMIN_SESSION_SECRET`
   - `ADMIN_DEFAULT_EMAIL`
   - `ADMIN_DEFAULT_PASSWORD`
   - `NEXT_PUBLIC_SITE_URL`
   - Optional: `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (only when enabling online gateway payments)
4. Push the schema and seed initial records:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

## Key Routes
- `/` — Cinematic intro + 15-section luxury storefront
- `/chicken` — Option A: Retail Chicken & Butcher Cuts store
- `/nattukozhi` — Option B: நாட்டுக்கோழி (Traditional Country Chicken, admin-controlled daily rate)
- `/wholesale` — Dynamic wholesale calculator & bulk enquiry portal
- `/delivery` — Salamangalam PIN code serviceability & slot checker
- `/checkout` — Retail delivery checkout (COD, UPI reference, Razorpay server verification scaffold)
- `/track` — Real-time order status tracker with printable order receipt
- `/admin` — Secure 15-module stall administrator dashboard with CSV order & customer exports
- `/api/health` — Live runtime & database connectivity diagnostics
