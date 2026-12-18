import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { AssistantClient } from "@/components/AssistantClient";

export default async function AssistantPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const messages = await prisma.aiConversationMessage.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  return (
    <AppShell
      user={user}
      title="Intelligent Fitness Assistant"
      subtitle="Context-grounded training, exercise alternatives, nutrition, and recovery coaching"
    >
      <AssistantClient initialMessages={messages} />
    </AppShell>
  );
}
