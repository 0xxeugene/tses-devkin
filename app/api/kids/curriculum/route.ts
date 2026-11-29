import { NextResponse, connection } from "next/server";
import { BLOCK_DEFINITIONS, KIDS_LESSONS } from "@/lib/kidsCurriculum";
import { getProgressState } from "@/lib/progressStore";

export async function GET() {
  await connection();
  const progress = getProgressState();
  const lessons = KIDS_LESSONS.map((lesson) => ({
    ...lesson,
    isUnlocked: progress.unlockedLessonIds.includes(lesson.id),
    isCompleted: Boolean(progress.completedLessons[lesson.id]),
    savedBlocks: progress.savedPrograms[lesson.id]?.blocks ?? [],
  }));

  return NextResponse.json({
    lessons,
    blocks: BLOCK_DEFINITIONS,
    progress,
  });
}

