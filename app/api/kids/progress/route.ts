import { NextResponse, connection } from "next/server";
import {
  getProgressState,
  saveCreativeProject,
  saveVisualProgram,
  updateLearnerPreferences,
} from "@/lib/progressStore";
import { BlockType, KidsInterest, ProficiencyLevel } from "@/lib/types";

export async function GET() {
  await connection();
  return NextResponse.json({ progress: getProgressState() });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    action?: "preferences" | "save_program" | "save_project";
    level?: ProficiencyLevel;
    selectedInterests?: KidsInterest[];
    learnerName?: string;
    lessonId?: string;
    blocks?: BlockType[];
    title?: string;
    emoji?: string;
  };

  if (body.action === "save_program" && body.lessonId && Array.isArray(body.blocks)) {
    const progress = saveVisualProgram(body.lessonId, body.blocks);
    return NextResponse.json({ progress });
  }

  if (body.action === "save_project" && Array.isArray(body.blocks)) {
    const progress = saveCreativeProject(body.title ?? "My Creation", body.blocks, body.emoji ?? "✨");
    return NextResponse.json({ progress });
  }

  const progress = updateLearnerPreferences({
    level: body.level,
    selectedInterests: body.selectedInterests,
    learnerName: body.learnerName,
  });

  return NextResponse.json({ progress });
}

