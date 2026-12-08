# AJ AZEEM JABBAR CHICKEN MUTTON STALL

Enterprise meat retail, traditional **நாட்டுக்கோழி**, wholesale automation, home delivery, and 15-module administration platform built for **AJ AZEEM JABBAR CHICKEN MUTTON STALL**, Salamangalam, Tamil Nadu 601301.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, GSAP ScrollTrigger, Framer Motion, Lucide Icons
- **Backend**: Next.js API Route Handlers (REST)
- **Database**: Prisma ORM (configured with SQLite out of the box; switch `provider = "postgresql"` in `prisma/schema.prisma` for production Postgres)

## Setup Instructions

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

5. Start development server:
   ```bash
   npm run dev
   ```

## Key Routes
- `/` — Cinematic intro + 15-section luxury storefront
- `/chicken` — Option A: Retail Chicken & Butcher Cuts store
- `/nattukozhi` — Option B: நாட்டுக்கோழி (Traditional Country Chicken, admin-controlled daily rate)
- `/wholesale` — Dynamic wholesale calculator & bulk enquiry portal
- `/delivery` — Salamangalam PIN code serviceability & slot checker
- `/checkout` — Retail delivery checkout (COD, UPI reference, Razorpay server verification scaffold)
- `/track` — Real-time order status tracker
- `/admin` — Secure 15-module stall administrator dashboard
