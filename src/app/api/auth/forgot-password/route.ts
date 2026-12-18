import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, hashToken } from "@/lib/auth";

const forgotSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again shortly." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  let devPreviewUrl: string | null = null;
  if (user) {
    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    await prisma.systemLog.create({
      data: {
        level: "INFO",
        category: "AUTH",
        actorUserId: user.id,
        message: "Password reset token issued",
      },
    });

    if (process.env.NODE_ENV !== "production") {
      devPreviewUrl = `/reset-password?token=${rawToken}`;
    }
  }

  return NextResponse.json({
    message:
      "If an account exists for that email, a password reset link has been generated.",
    devPreviewUrl,
  });
}
