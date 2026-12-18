import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const waterSchema = z.object({
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amountMl: z.number().int().min(50).max(3000),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = waterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid water amount" }, { status: 400 });
  }

  const entry = await prisma.waterLog.create({
    data: {
      userId: user.id,
      logDate: parsed.data.logDate,
      amountMl: parsed.data.amountMl,
    },
  });

  return NextResponse.json({ entry });
}
