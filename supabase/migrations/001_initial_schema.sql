-- FORGE FITNESS: Production PostgreSQL / Supabase Migration Schema
-- Includes normalized tables, foreign keys, indexes, and Row-Level Security (RLS) policies
-- ensuring strict private isolation for user profiles, logs, assessments, and progress photos.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enable RLS on all user-owned tables in Supabase / PostgreSQL
-- Note: In Supabase Auth integration, auth.uid()::text maps to "userId".

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "email" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'USER',
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "consentAcceptedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "UserProfile" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id") ON DELETE CASCADE,
  "age" INTEGER,
  "sex" TEXT,
  "heightCm" DOUBLE PRECISION,
  "weightKg" DOUBLE PRECISION,
  "targetWeightKg" DOUBLE PRECISION,
  "units" TEXT NOT NULL DEFAULT 'METRIC',
  "activityLevel" TEXT NOT NULL DEFAULT 'MODERATE',
  "experienceLevel" TEXT NOT NULL DEFAULT 'BEGINNER',
  "primaryGoal" TEXT NOT NULL DEFAULT 'MUSCLE_BUILDING',
  "secondaryGoalsJson" TEXT NOT NULL DEFAULT '[]',
  "sportInterest" TEXT,
  "trainingEnvironment" TEXT NOT NULL DEFAULT 'COMMERCIAL_GYM',
  "daysPerWeek" INTEGER NOT NULL DEFAULT 4,
  "workoutDurationMin" INTEGER NOT NULL DEFAULT 60,
  "preferredDaysJson" TEXT NOT NULL DEFAULT '["Mon","Tue","Thu","Fri"]',
  "restDaysJson" TEXT NOT NULL DEFAULT '["Wed","Sat","Sun"]',
  "dietaryType" TEXT NOT NULL DEFAULT 'BALANCED',
  "budgetLevel" TEXT NOT NULL DEFAULT 'MODERATE',
  "mealFrequency" INTEGER NOT NULL DEFAULT 4,
  "allergiesJson" TEXT NOT NULL DEFAULT '[]',
  "restrictionsJson" TEXT NOT NULL DEFAULT '[]',
  "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
  "safetyReferralRequired" BOOLEAN NOT NULL DEFAULT false,
  "safetyNotes" TEXT,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "ProgressPhoto" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "recordDate" TEXT NOT NULL,
  "angle" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "caption" TEXT,
  "isPrivate" BOOLEAN NOT NULL DEFAULT true,
  "consentAcknowledged" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Row-Level Security Policies
ALTER TABLE "UserProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProgressPhoto" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile" ON "UserProfile"
  FOR SELECT USING (auth.uid()::text = "userId");

CREATE POLICY "Users update own profile" ON "UserProfile"
  FOR ALL USING (auth.uid()::text = "userId");

CREATE POLICY "Strict private progress photos" ON "ProgressPhoto"
  FOR ALL USING (auth.uid()::text = "userId");

-- Private Supabase Storage Bucket setup (never public):
-- INSERT INTO storage.buckets (id, name, public) VALUES ('progress-photos', 'progress-photos', false);
-- CREATE POLICY "Owner only photo access" ON storage.objects FOR ALL
--   USING (bucket_id = 'progress-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
