import { NextResponse, connection } from "next/server";
import { KIDS_LESSONS } from "@/lib/kidsCurriculum";
import { getProgressState } from "@/lib/progressStore";

export async function GET() {
  await connection();
  const progress = getProgressState();
  const completedCount = Object.keys(progress.completedLessons).length;
  const totalLessons = KIDS_LESSONS.length;

  const lessonBreakdown = KIDS_LESSONS.map((lesson) => {
    const record = progress.completedLessons[lesson.id];
    const saved = progress.savedPrograms[lesson.id];
    return {
      id: lesson.id,
      title: lesson.title,
      concept: lesson.concept,
      level: lesson.level,
      status: record
        ? "completed"
        : progress.unlockedLessonIds.includes(lesson.id)
        ? saved && saved.blocks.length > 0
          ? "in_progress"
          : "unlocked"
        : "locked",
      starsEarned: record?.starsEarned ?? 0,
      completedAt: record?.completedAt ?? null,
      savedBlocksCount: saved?.blocks.length ?? 0,
    };
  });

  return NextResponse.json({
    household: "The Okafor Household",
    learner: {
      id: progress.learnerId,
      name: progress.learnerName,
      age: progress.age,
      level: progress.level,
      selectedInterests: progress.selectedInterests,
    },
    metrics: {
      xp: progress.xp,
      coins: progress.coins,
      stars: progress.stars,
      streakDays: progress.streakDays,
      completedCount,
      totalLessons,
      completionPercent: Math.round((completedCount / totalLessons) * 100),
      badgesCount: progress.badges.length,
    },
    badges: progress.badges,
    lessonBreakdown,
    recentProjects: progress.projects.slice(0, 5),
  });
}

