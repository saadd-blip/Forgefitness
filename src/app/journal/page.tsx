import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { JournalClient } from "@/components/JournalClient";

export default async function JournalPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const photos = await prisma.progressPhoto.findMany({
    where: { userId: user.id },
    orderBy: [{ recordDate: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      recordDate: true,
      angle: true,
      caption: true,
      isPrivate: true,
    },
  });

  return (
    <AppShell
      user={user}
      title="Transformation Journal"
      subtitle="Private, owner-only progress photographs and before-and-after comparison"
    >
      <JournalClient photos={photos} />
    </AppShell>
  );
}
