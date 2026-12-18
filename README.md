# FORGE FITNESS

**Build your strength. Shape your journey.**

FORGE FITNESS is an intelligent, personalized fitness operating platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma, and SQLite/PostgreSQL.

## Core Capabilities

- **Four Adaptable Goal Profiles**: Muscle Building, Lean & Athletic, Fat Loss & Fitness, and Strength & Performance (combinable).
- **Multi-Step Assessment & Clinical Safety Screening**: Collects demographics, experience, schedule, equipment, exercise preferences, injuries, health conditions, pregnancy, and youth flags—automatically excluding contraindicated movements and disabling aggressive caloric targets when referral flags trigger.
- **Time-Based Transformation Planner**: Supports 4w, 8w, 12w, 16w, 6 months, and custom 4–52 week timelines with phased mesocycles, deloads, and checkpoint milestones.
- **Workout Programming & Live Player**: Selects Full Body, Upper/Lower, PPL, 4-Day Hypertrophy, Bro Split, Strength, Athletic Conditioning, or Bodyweight programs; includes rest timer, previous performance benchmarks, live substitutions, skip reasons, and RPE-aware progressive overload.
- **Nutrition Engine & Pakistani Food Database**: Validated Mifflin-St Jeor energy & macro estimates across 9 diet profiles including Pakistani Traditional, Vegetarian, Vegan, High-Protein, and Budget-Conscious, with USDA/food-composition reference items (eggs, chicken tikka/karahi, daal, chana, basmati rice, whole-wheat roti, dahi, fish, oats, nuts).
- **Sports & Performance Mode**: Supplementary programming and injury-prevention education for Cricket, Football, Basketball, Running, Boxing, Cycling, and General Athletic Conditioning.
- **Progress Analytics & Private Transformation Journal**: Real DB-driven SVG charts (body weight, training volume, estimated 1RM, adherence), measurement logs, and strict owner-only private progress photo storage outside `/public`.
- **Intelligent Context-Aware AI Assistant**: Grounded strictly in verified user DB records with configurable OpenAI/Gemini support and deterministic zero-key fallback.
- **Role-Protected Admin Console (`/admin`)**: User management, exercise & media management, training/meal templates, nutrition DB, AI provider/safety config, content management, and system audit logs.

## Local Development Setup

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open `http://localhost:3000`.

### Seeded Demo Accounts

- **Demo Athlete**: `demo@forgefitness.app` / `ForgeUser123!`
- **Demo Admin**: `admin@forgefitness.app` / `ForgeAdmin123!`

## Testing & Verification

```bash
npm test          # Vitest unit & domain engine tests
npm run lint      # ESLint checks
npm run build     # Next.js production build
```

## Production Deployment (Vercel + Managed PostgreSQL / Supabase)

1. Provision a managed PostgreSQL database (or Supabase project) and run `supabase/migrations/001_initial_schema.sql` for PostgreSQL tables and Row-Level Security (RLS) policies.
2. Update `prisma/schema.prisma` `datasource.provider` to `"postgresql"` and run `npx prisma migrate deploy`.
3. Configure environment variables from `.env.example`:
   - `DATABASE_URL` / `DIRECT_URL`
   - `AUTH_SECRET` (32+ byte random string)
   - `APP_URL`
   - Optional AI keys: `AI_PROVIDER` (`FALLBACK` | `OPENAI` | `GEMINI`), `OPENAI_API_KEY`, `GEMINI_API_KEY`
   - Optional Supabase keys: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
4. Configure a private (non-public) object storage bucket (`progress-photos`) for production serverless photo uploads.
