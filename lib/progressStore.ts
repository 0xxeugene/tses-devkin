import { KIDS_LESSONS, getLessonById } from "./kidsCurriculum";
import { runBlockProgram } from "./blockEngine";
import { BlockType, KidsInterest, LearnerProgressState, ProficiencyLevel } from "./types";

function createInitialState(): LearnerProgressState {
  return {
    learnerId: "learner-maya-01",
    learnerName: "Maya",
    age: 6,
    selectedInterests: ["space", "animals", "robots"],
    level: "beginner",
    xp: 40,
    coins: 25,
    stars: 3,
    streakDays: 4,
    badges: [
      {
        id: "badge-welcome",
        name: "First Spark",
        icon: "🌟",
        earnedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ],
    completedLessons: {},
    savedPrograms: {
      "seq-1": {
        lessonId: "seq-1",
        blocks: ["move_right"],
        updatedAt: new Date().toISOString(),
      },
    },
    unlockedLessonIds: ["seq-1"],
    projects: [
      {
        id: "proj-dance",
        title: "Pip's Happy Dance",
        blocks: ["move_right", "jump", "sparkle", "sound"],
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        emoji: "🦊",
      },
      {
        id: "proj-rocket",
        title: "Rocket Zoom",
        blocks: ["set_var_star", "repeat_2", "move_right", "sparkle"],
        createdAt: new Date(Date.now() - 43200000).toISOString(),
        emoji: "🚀",
      },
    ],
  };
}

// Persist across HMR reloads in dev via globalThis
const globalStore = globalThis as typeof globalThis & {
  __devkinProgress?: LearnerProgressState;
};

export function getProgressState(): LearnerProgressState {
  if (!globalStore.__devkinProgress) {
    globalStore.__devkinProgress = createInitialState();
  }
  return globalStore.__devkinProgress;
}

export function updateLearnerPreferences(updates: {
  level?: ProficiencyLevel;
  selectedInterests?: KidsInterest[];
  learnerName?: string;
}): LearnerProgressState {
  const state = getProgressState();
  if (updates.level) state.level = updates.level;
  if (updates.selectedInterests) state.selectedInterests = updates.selectedInterests;
  if (updates.learnerName) state.learnerName = updates.learnerName;
  return state;
}

export function saveVisualProgram(lessonId: string, blocks: BlockType[]): LearnerProgressState {
  const state = getProgressState();
  state.savedPrograms[lessonId] = {
    lessonId,
    blocks,
    updatedAt: new Date().toISOString(),
  };
  return state;
}

export function saveCreativeProject(title: string, blocks: BlockType[], emoji: string): LearnerProgressState {
  const state = getProgressState();
  state.projects.unshift({
    id: `proj-${Date.now()}`,
    title: title.trim() || "My Cool Program",
    blocks,
    createdAt: new Date().toISOString(),
    emoji: emoji || "✨",
  });
  return state;
}

export function submitLessonAttempt(params: {
  lessonId: string;
  blocks: BlockType[];
  quizPassed: boolean;
}) {
  const state = getProgressState();
  const lesson = getLessonById(params.lessonId);
  if (!lesson) {
    return { error: "Lesson not found", status: 404 as const };
  }

  // Enforce prerequisite before accepting submission
  if (
    lesson.prerequisiteLessonId &&
    !state.completedLessons[lesson.prerequisiteLessonId]
  ) {
    return {
      error: "Complete the previous lesson first to unlock this adventure!",
      status: 403 as const,
    };
  }

  // Always save the program state so interrupted sessions are preserved
  state.savedPrograms[lesson.id] = {
    lessonId: lesson.id,
    blocks: params.blocks,
    updatedAt: new Date().toISOString(),
  };

  const validation = runBlockProgram(lesson, params.blocks);
  if (!validation.passed) {
    return {
      status: 200 as const,
      completed: false,
      duplicateRewardPrevented: false,
      validation,
      rewardsGranted: null,
      unlockedLessonId: null,
      progress: state,
    };
  }

  if (!params.quizPassed) {
    return {
      status: 200 as const,
      completed: false,
      duplicateRewardPrevented: false,
      validation: {
        ...validation,
        feedback: "Great coding! Now answer the quick Pip Quiz to earn your stars!",
      },
      rewardsGranted: null,
      unlockedLessonId: null,
      progress: state,
    };
  }

  // Prevent duplicate rewards if already completed
  const existing = state.completedLessons[lesson.id];
  if (existing) {
    existing.attempts += 1;
    return {
      status: 200 as const,
      completed: true,
      duplicateRewardPrevented: true,
      validation,
      rewardsGranted: {
        xp: 0,
        coins: 0,
        stars: 0,
        note: "Already mastered! Great practice — no duplicate rewards added.",
      },
      unlockedLessonId: null,
      progress: state,
    };
  }

  // Grant rewards once
  state.xp += lesson.rewards.xp;
  state.coins += lesson.rewards.coins;
  state.stars += validation.starsEarned;
  if (!state.badges.some((b) => b.id === lesson.rewards.badgeId)) {
    state.badges.push({
      id: lesson.rewards.badgeId,
      name: lesson.rewards.badgeName,
      icon: lesson.rewards.badgeIcon,
      earnedAt: new Date().toISOString(),
    });
  }

  state.completedLessons[lesson.id] = {
    lessonId: lesson.id,
    starsEarned: validation.starsEarned,
    xpAwarded: lesson.rewards.xp,
    coinsAwarded: lesson.rewards.coins,
    completedAt: new Date().toISOString(),
    attempts: 1,
  };

  // Unlock next lesson in curriculum
  const nextLesson = KIDS_LESSONS.find((l) => l.prerequisiteLessonId === lesson.id);
  let unlockedLessonId: string | null = null;
  if (nextLesson && !state.unlockedLessonIds.includes(nextLesson.id)) {
    state.unlockedLessonIds.push(nextLesson.id);
    unlockedLessonId = nextLesson.id;
  }

  return {
    status: 200 as const,
    completed: true,
    duplicateRewardPrevented: false,
    validation,
    rewardsGranted: {
      xp: lesson.rewards.xp,
      coins: lesson.rewards.coins,
      stars: validation.starsEarned,
      badge: {
        id: lesson.rewards.badgeId,
        name: lesson.rewards.badgeName,
        icon: lesson.rewards.badgeIcon,
      },
    },
    unlockedLessonId,
    progress: state,
  };
}

