import { NextResponse } from "next/server";
import { submitLessonAttempt } from "@/lib/progressStore";
import { BlockType } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    lessonId?: string;
    blocks?: BlockType[];
    quizPassed?: boolean;
  };

  if (!body.lessonId || !Array.isArray(body.blocks)) {
    return NextResponse.json(
      { error: "lessonId and blocks array are required" },
      { status: 400 }
    );
  }

  const result = submitLessonAttempt({
    lessonId: body.lessonId,
    blocks: body.blocks,
    quizPassed: Boolean(body.quizPassed),
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result);
}

