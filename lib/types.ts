export type ProficiencyLevel = "beginner" | "intermediate" | "expert";

export type KidsInterest =
  | "space"
  | "dinosaurs"
  | "robots"
  | "art"
  | "animals";

export type BlockType =
  | "start"
  | "move_right"
  | "move_left"
  | "move_up"
  | "move_down"
  | "jump"
  | "sparkle"
  | "sound"
  | "repeat_2"
  | "repeat_3"
  | "if_gem"
  | "set_var_star";

export interface BlockDefinition {
  type: BlockType;
  label: string;
  shortLabel: string;
  category: "events" | "motion" | "looks" | "loops" | "logic" | "variables";
  color: string;
  borderColor: string;
  icon: string;
  minLevel: ProficiencyLevel;
  narration: string;
}

export interface GridCoord {
  x: number;
  y: number;
}

export interface QuizQuestion {
  prompt: string;
  narration: string;
  options: {
    id: string;
    label: string;
    icon: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export interface KidsLesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  level: ProficiencyLevel;
  interest: KidsInterest;
  concept: string;
  conceptAnalogy: string;
  narrationIntro: string;
  conceptSteps: {
    title: string;
    body: string;
    visualType: "sequence" | "variable" | "loop" | "condition" | "event";
    narration: string;
  }[];
  challenge: {
    title: string;
    instruction: string;
    narration: string;
    gridSize: number;
    start: GridCoord;
    goal: GridCoord;
    obstacles: GridCoord[];
    gems: GridCoord[];
    allowedBlocks: BlockType[];
    maxBlocks: number;
    requireLoop?: boolean;
    requireCondition?: boolean;
    requireVariable?: boolean;
    hint: string;
    characterEmoji: string;
    goalEmoji: string;
    themeBg: string;
  };
  quiz: QuizQuestion;
  rewards: {
    stars: number;
    xp: number;
    coins: number;
    badgeId: string;
    badgeName: string;
    badgeIcon: string;
  };
  prerequisiteLessonId: string | null;
}

export interface SavedProgram {
  lessonId: string;
  blocks: BlockType[];
  updatedAt: string;
}

export interface CompletedLessonRecord {
  lessonId: string;
  starsEarned: number;
  xpAwarded: number;
  coinsAwarded: number;
  completedAt: string;
  attempts: number;
}

export interface LearnerProgressState {
  learnerId: string;
  learnerName: string;
  age: number;
  selectedInterests: KidsInterest[];
  level: ProficiencyLevel;
  xp: number;
  coins: number;
  stars: number;
  streakDays: number;
  badges: { id: string; name: string; icon: string; earnedAt: string }[];
  completedLessons: Record<string, CompletedLessonRecord>;
  savedPrograms: Record<string, SavedProgram>;
  unlockedLessonIds: string[];
  projects: {
    id: string;
    title: string;
    blocks: BlockType[];
    createdAt: string;
    emoji: string;
  }[];
}

export interface SimulationStep {
  x: number;
  y: number;
  collectedGem?: string;
  action?: string;
  variableValue?: string;
  hitObstacle?: boolean;
  outOfBounds?: boolean;
  blockIndex: number;
}

export interface ValidationResult {
  passed: boolean;
  reachedGoal: boolean;
  collectedAllGems: boolean;
  metConceptRequirement: boolean;
  feedback: string;
  steps: SimulationStep[];
  starsEarned: number;
}

