import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  hashPassword,
  sanitizeText,
  setSessionCookie,
} from "@/lib/auth";

const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: z.string().min(8).max(100),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: "You must acknowledge the privacy and safety terms to continue.",
  }),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`signup:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const name = sanitizeText(parsed.data.name, 80);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        role: "USER",
        consentAcceptedAt: new Date(),
        profile: {
          create: {
            onboardingCompleted: false,
          },
        },
        preferences: {
          create: {},
        },
        notifications: {
          create: {
            type: "SYSTEM",
            title: "Welcome to FORGE FITNESS",
            body: "Complete your fitness assessment to generate your personalized training and nutrition system.",
            link: "/onboarding",
          },
        },
      },
    });

    await prisma.systemLog.create({
      data: {
        level: "INFO",
        category: "AUTH",
        actorUserId: user.id,
        message: "New user account created",
        metadataJson: JSON.stringify({ email }),
      },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: "USER",
      name: user.name,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        onboardingCompleted: false,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    );
  }
}
