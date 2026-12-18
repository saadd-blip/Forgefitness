import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { AppShell } from "@/components/AppShell";
import { ExerciseLibraryClient } from "@/components/ExerciseLibraryClient";

export default async function ExercisesPage() {
  const [user, exercises] = await Promise.all([
    getSessionUser(),
    prisma.exercise.findMany({
      where: { isPublished: true },
      orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
    }),
  ]);

  if (user) {
    return (
      <AppShell
        user={user}
        title="Exercise Library"
        subtitle="Searchable movements with technique cues, common mistakes, safety notes, and alternatives"
      >
        <ExerciseLibraryClient exercises={exercises} />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F2] text-[#171A19]">
      <PublicNavbar isAuthenticated={false} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
            EXERCISE DATABASE
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Biomechanical Exercise Library
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#747B76]">
            Filter across chest, back, shoulders, arms, legs, glutes, calves,
            core, conditioning, and mobility movements with clear instructions
            and joint-friendly alternatives.
          </p>
        </div>
        <ExerciseLibraryClient exercises={exercises} />
      </main>
      <PublicFooter />
    </div>
  );
}
