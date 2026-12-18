import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  topic: z.string().min(2).max(80),
  message: z.string().min(10).max(1500),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`contact:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Try again shortly." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill out all contact fields accurately." },
      { status: 400 }
    );
  }

  await prisma.systemLog.create({
    data: {
      level: "INFO",
      category: "CONTACT",
      message: `Contact inquiry (${sanitizeText(parsed.data.topic, 80)})`,
      metadataJson: JSON.stringify({
        name: sanitizeText(parsed.data.name, 80),
        email: parsed.data.email.trim().toLowerCase(),
        message: sanitizeText(parsed.data.message, 1000),
      }),
    },
  });

  return NextResponse.json({
    ok: true,
    message: "Thank you. Your message has been logged for our team.",
  });
}
