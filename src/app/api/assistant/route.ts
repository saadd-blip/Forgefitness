import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateAiCoachReply } from "@/lib/ai-coach";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await prisma.aiConversationMessage.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  return NextResponse.json({ messages });
}

const chatSchema = z.object({
  message: z.string().min(1).max(1000),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`ai:${user.id}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Assistant rate limit reached. Please wait a moment." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a message." }, { status: 400 });
  }

  const cleanMsg = sanitizeText(parsed.data.message, 1000);
  await prisma.aiConversationMessage.create({
    data: {
      userId: user.id,
      role: "USER",
      content: cleanMsg,
      providerUsed: "USER",
    },
  });

  const { reply, providerUsed } = await generateAiCoachReply(user.id, cleanMsg);

  const assistantMessage = await prisma.aiConversationMessage.create({
    data: {
      userId: user.id,
      role: "ASSISTANT",
      content: reply,
      providerUsed,
    },
  });

  return NextResponse.json({ message: assistantMessage });
}
