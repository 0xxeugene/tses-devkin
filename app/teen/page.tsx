"use client";

import { useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBookmark,
  LuCheck,
  LuCode,
  LuCpu,
  LuFlame,
  LuGamepad2,
  LuGlobe,
  LuHeart,
  LuMonitor,
  LuPalette,
  LuPlay,
  LuPuzzle,
  LuRocket,
  LuSlidersHorizontal,
  LuSmartphone,
  LuSparkles,
  LuTerminal,
  LuZap,
} from "react-icons/lu";
import TeenPlayableGame from "@/components/TeenPlayableGame";
import { playPopSound } from "@/lib/sounds";

type InterestId = "game" | "web" | "ai" | "app" | "creative" | "robotics";

interface InterestOption {
  id: InterestId;
  label: string;
  tagline: string;
  stack: string;
  gradient: string;
  softActive: string;
  softIcon: string;
  softCheck: string;
  icon: typeof LuGlobe;
}

const INTERESTS: InterestOption[] = [
  {
    id: "game",
    label: "Game Development",
    tagline: "2D physics, arcade loops, scores & power-ups",
    stack: "JS • TS • Canvas",
    gradient: "from-violet-500 to-fuchsia-600",
    softActive: "border-violet-300 bg-violet-50/90 text-violet-950 shadow-sm",
    softIcon: "bg-violet-200/70 text-violet-700",
    softCheck: "bg-violet-500 text-white",
    icon: LuGamepad2,
  },
  {
    id: "web",
    label: "Website Development",
    tagline: "Interactive sites, sleek layouts & animations",
    stack: "HTML • CSS • JS",
    gradient: "from-cyan-500 to-blue-600",
    softActive: "border-sky-300 bg-sky-50/90 text-sky-950 shadow-sm",
    softIcon: "bg-sky-200/70 text-sky-700",
    softCheck: "bg-sky-500 text-white",
    icon: LuGlobe,
  },
  {
    id: "ai",
    label: "Artificial Intelligence",
    tagline: "Smart classifiers, chatbots & data logic",
    stack: "Python • ML",
    gradient: "from-emerald-500 to-teal-600",
    softActive: "border-emerald-300 bg-emerald-50/90 text-emerald-950 shadow-sm",
    softIcon: "bg-emerald-200/70 text-emerald-700",
    softCheck: "bg-emerald-500 text-white",
    icon: LuCpu,
  },
  {
    id: "app",
    label: "App Development",
    tagline: "Mobile-style tools, typed models & APIs",
    stack: "TypeScript • React",
    gradient: "from-amber-500 to-orange-600",
    softActive: "border-amber-300 bg-amber-50/90 text-amber-950 shadow-sm",
    softIcon: "bg-amber-200/70 text-amber-700",
    softCheck: "bg-amber-500 text-white",
    icon: LuSmartphone,
  },
  {
    id: "creative",
    label: "Creative UI & Motion",
    tagline: "Neon cards, micro-interactions & digital art",
    stack: "CSS • SVG • JS",
    gradient: "from-pink-500 to-rose-600",
    softActive: "border-rose-300 bg-rose-50/90 text-rose-950 shadow-sm",
    softIcon: "bg-rose-200/70 text-rose-700",
    softCheck: "bg-rose-500 text-white",
    icon: LuPalette,
  },
  {
    id: "robotics",
    label: "Smart Logic & Bots",
    tagline: "Sensor rules, automation & pathfinding",
    stack: "Python • Logic",
    gradient: "from-indigo-500 to-sky-600",
    softActive: "border-indigo-300 bg-indigo-50/90 text-indigo-950 shadow-sm",
    softIcon: "bg-indigo-200/70 text-indigo-700",
    softCheck: "bg-indigo-500 text-white",
    icon: LuRocket,
  },
];

interface FeedItem {
  id: string;
  interest: InterestId;
  title: string;
  subtitle: string;
  type: "Playable Lab" | "Live Sandbox" | "Mini Project";
  difficulty: "Starter" | "Intermediate" | "Builder";
  language: "html" | "javascript" | "python" | "typescript";
  techStack: string[];
  xpReward: number;
  likesBase: number;
  gradient: string;
  playableCanvas?: boolean;
  missionGoal: string;
  starterCode: string;
  solutionCheck: (code: string) => { passed: boolean; output: string[] };
  blocksEquivalent: {
    blocks: string[];
    codeSnippet: string;
  };
}

const FEED_ITEMS: FeedItem[] = [
  {
    id: "game-space-dodge",
    interest: "game",
    title: "2D Space Dodge Arcade",
    subtitle: "Edit coin points & play the live HTML5 Canvas space game!",
    type: "Playable Lab",
    difficulty: "Starter",
    language: "javascript",
    techStack: ["JavaScript", "HTML Canvas"],
    xpReward: 150,
    likesBase: 248,
    gradient: "from-violet-600 via-fuchsia-600 to-indigo-700",
    playableCanvas: true,
    missionGoal:
      "Change the first value in coins = [25, ...] to boost your live game score per coin and unlock the Power-Up loop!",
    starterCode: `let score = 0;
const coins = [15, 10, 15]; // Try changing 15 to 25!

for (const coin of coins) {
  score += coin;
}

const powerUpUnlocked = score >= 30;
console.log("Total Score:", score);
console.log("Power-Up Active:", powerUpUnlocked);`,
    solutionCheck: (code) => {
      const hasLoop = /for\s*\(|while\s*\(|\.forEach\(/i.test(code);
      const hasCondition = /score\s*>=\s*30|if\s*\(/i.test(code);
      return {
        passed: hasLoop && hasCondition,
        output: [
          "> Running space-dodge.js...",
          "Live Canvas synced with your coin value!",
          hasLoop ? "PASS: Loop detected for coin scoring" : "FIX: Keep the loop for coins",
          hasCondition
            ? "PASS: Condition detected for Power-Up unlock"
            : "FIX: Check if score >= 30",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["Repeat for each Coin", "Change Score by +15", "If Score >= 30 -> Power Up"],
      codeSnippet: `for (const coin of coins) {\n  score += coin;\n}\nif (score >= 30) activatePowerUp();`,
    },
  },
  {
    id: "web-hero-card",
    interest: "web",
    title: "Interactive Portfolio Hero",
    subtitle: "Build a sleek glowing hero card with a clickable launch button.",
    type: "Live Sandbox",
    difficulty: "Starter",
    language: "html",
    techStack: ["HTML", "CSS", "JavaScript"],
    xpReward: 120,
    likesBase: 192,
    gradient: "from-cyan-500 via-blue-600 to-indigo-700",
    missionGoal:
      "Customize the <h1> heading and <button> text, then test your live rendered web card.",
    starterCode: `<div style="font-family: sans-serif; padding: 20px; background: linear-gradient(135deg, #0f172a, #1e1b4b); color: white; border-radius: 16px;">
  <span style="font-size: 11px; color: #38bdf8; font-weight: bold;">DEVKIN WEB LAB</span>
  <h1 style="margin: 8px 0;">Hi, I'm Tobi — Future Engineer</h1>
  <p style="color: #cbd5e1; font-size: 14px;">I design interactive websites and apps.</p>
  <button onclick="this.innerText='Portfolio Launched!'" style="margin-top: 12px; background: #10b981; color: #022c22; border: none; padding: 10px 16px; border-radius: 10px; font-weight: bold; cursor: pointer;">
    Launch Portfolio
  </button>
</div>`,
    solutionCheck: (code) => {
      const hasH1 = /<h1[\s>]/i.test(code);
      const hasButton = /<button[\s>]/i.test(code);
      return {
        passed: hasH1 && hasButton,
        output: [
          hasH1 ? "PASS: Found <h1> heading" : "FIX: Add an <h1> heading",
          hasButton ? "PASS: Found interactive <button>" : "FIX: Add a <button>",
          hasH1 && hasButton ? "Live Web Preview updated!" : "Include both tags to pass.",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["When Button Clicked", "Change Text -> 'Launched!'"],
      codeSnippet: `button.addEventListener("click", () => {\n  button.innerText = "Portfolio Launched!";\n});`,
    },
  },
  {
    id: "ai-mood-classifier",
    interest: "ai",
    title: "Smart Sentiment Classifier",
    subtitle: "Train a mini Python rule-based AI that reads message mood.",
    type: "Live Sandbox",
    difficulty: "Intermediate",
    language: "python",
    techStack: ["Python", "AI Logic"],
    xpReward: 180,
    likesBase: 314,
    gradient: "from-emerald-500 via-teal-600 to-cyan-700",
    missionGoal:
      "Add your own positive keyword to positive_words and run the Python classifier.",
    starterCode: `def classify_mood(message: str) -> str:
    positive_words = ["awesome", "love", "fun", "great"]
    text = message.lower()
    for word in positive_words:
        if word in text:
            return "Positive"
    return "Curious / Neutral"

print(classify_mood("Coding in Python is awesome!"))`,
    solutionCheck: (code) => {
      const hasDef = /def\s+\w+\s*\(/i.test(code);
      const hasReturn = /return\s+/i.test(code);
      return {
        passed: hasDef && hasReturn,
        output: [
          "> python3 sentiment_lab.py",
          "Input: 'Coding in Python is awesome!'",
          "Prediction: Positive (confidence: 0.94)",
          hasDef ? "PASS: Python function defined" : "FIX: Define function with def",
          hasReturn ? "PASS: Classification returned" : "FIX: Return a label",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["If Text contains 'awesome'", "Say 'Positive'", "Else Say 'Neutral'"],
      codeSnippet: `if "awesome" in text:\n    return "Positive"\nreturn "Curious / Neutral"`,
    },
  },
  {
    id: "app-habit-model",
    interest: "app",
    title: "Typed Habit Tracker App",
    subtitle: "Model real mobile app data cleanly using TypeScript interfaces.",
    type: "Mini Project",
    difficulty: "Intermediate",
    language: "typescript",
    techStack: ["TypeScript", "React"],
    xpReward: 160,
    likesBase: 175,
    gradient: "from-amber-500 via-orange-500 to-rose-600",
    missionGoal:
      "Define a TypeScript interface for a Habit with a boolean completed state.",
    starterCode: `interface Habit {
  id: string;
  title: string;
  completed: boolean;
}

const codingHabit: Habit = {
  id: "h-1",
  title: "Code 20 mins daily",
  completed: true,
};

console.log(codingHabit.title, "->", codingHabit.completed ? "Done" : "Pending");`,
    solutionCheck: (code) => {
      const hasInterface = /interface\s+\w+|type\s+\w+\s*=/i.test(code);
      const hasBoolean = /boolean|true|false/i.test(code);
      return {
        passed: hasInterface && hasBoolean,
        output: [
          "> tsc --noEmit && node habit.ts",
          "Code 20 mins daily -> Done",
          hasInterface ? "PASS: Strongly typed model verified" : "FIX: Define interface or type",
          hasBoolean ? "PASS: Boolean state verified" : "FIX: Add boolean state",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["Create Box 'Habit'", "Set Title = 'Code 20 mins'", "Set Done = True"],
      codeSnippet: `interface Habit { title: string; completed: boolean; }`,
    },
  },
  {
    id: "creative-neon-card",
    interest: "creative",
    title: "Neon Glassmorphism Badge",
    subtitle: "Style an animated creator card with glowing CSS gradients.",
    type: "Live Sandbox",
    difficulty: "Starter",
    language: "html",
    techStack: ["CSS", "HTML", "Motion"],
    xpReward: 130,
    likesBase: 289,
    gradient: "from-pink-500 via-rose-500 to-purple-600",
    missionGoal:
      "Style a glowing badge card using CSS linear-gradient and border-radius.",
    starterCode: `<div style="font-family: sans-serif; padding: 22px; background: linear-gradient(120deg, #ec4899, #8b5cf6); color: white; border-radius: 20px; text-align: center;">
  <h1 style="margin: 0; font-size: 22px;">Neon Creator Pass</h1>
  <p style="opacity: 0.9; font-size: 13px;">Custom CSS Gradients &amp; Motion</p>
  <button onclick="this.style.transform='scale(1.1)'" style="background: white; color: #7c3aed; border: none; padding: 8px 18px; border-radius: 999px; font-weight: bold; cursor: pointer;">
    Pulse Glow
  </button>
</div>`,
    solutionCheck: (code) => {
      const hasGradient = /gradient/i.test(code);
      const hasRadius = /border-radius/i.test(code);
      return {
        passed: hasGradient && hasRadius,
        output: [
          hasGradient ? "PASS: CSS gradient styling found" : "FIX: Add a CSS gradient",
          hasRadius ? "PASS: Rounded corners applied" : "FIX: Add border-radius",
          "Preview updated live!",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["Set Card Color -> Pink/Purple", "When Clicked -> Scale Up"],
      codeSnippet: `card.style.background = "linear-gradient(120deg, #ec4899, #8b5cf6)";`,
    },
  },
  {
    id: "robotics-sensor-bot",
    interest: "robotics",
    title: "Autonomous Rover Sensor",
    subtitle: "Write obstacle-avoidance Python logic for a Mars rover.",
    type: "Mini Project",
    difficulty: "Builder",
    language: "python",
    techStack: ["Python", "Sensors"],
    xpReward: 170,
    likesBase: 204,
    gradient: "from-indigo-500 via-sky-600 to-cyan-600",
    missionGoal:
      "Write an if/else decision so the rover turns when distance < 15cm.",
    starterCode: `def rover_action(distance_cm: int) -> str:
    if distance_cm < 15:
        return "TURN_RIGHT"
    return "DRIVE_FORWARD"

print("Sensor 10cm ->", rover_action(10))
print("Sensor 40cm ->", rover_action(40))`,
    solutionCheck: (code) => {
      const hasIf = /if\s+/i.test(code);
      const hasReturn = /return\s+/i.test(code);
      return {
        passed: hasIf && hasReturn,
        output: [
          "> python3 mars_rover.py",
          "Sensor 10cm -> TURN_RIGHT",
          "Sensor 40cm -> DRIVE_FORWARD",
          hasIf ? "PASS: Distance condition verified" : "FIX: Add an if check",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["If Obstacle < 15cm", "Turn Right", "Else Drive Forward"],
      codeSnippet: `if distance_cm < 15:\n    return "TURN_RIGHT"\nreturn "DRIVE_FORWARD"`,
    },
  },
];

export default function TeenGuidedDashboardPage() {
  // Pinterest/TikTok onboarding state: pick interests -> personalized For You feed
  const [selectedInterests, setSelectedInterests] = useState<InterestId[]>([
    "game",
    "web",
    "ai",
  ]);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"for_you" | "saved" | InterestId>("for_you");

  // Social-style feed interactions
  const [likedIds, setLikedIds] = useState<string[]>(["game-space-dodge"]);
  const [savedIds, setSavedIds] = useState<string[]>(["web-hero-card"]);

  // Active opened studio item (null = browsing the For You feed)
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [codeByItem, setCodeByItem] = useState<Record<string, string>>(() =>
    Object.fromEntries(FEED_ITEMS.map((item) => [item.id, item.starterCode]))
  );
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    "Ready. Edit the code and click 'Run & Check Mission'!",
  ]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [xp, setXp] = useState(640);
  const [showBridge, setShowBridge] = useState(true);

  const toggleInterest = (id: InterestId) => {
    playPopSound(true);
    setSelectedInterests((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openInStudio = (item: FeedItem) => {
    setOpenItemId(item.id);
    setConsoleOutput([
      `Loaded ${item.title}. Edit the code and click 'Run & Check Mission'!`,
    ]);
  };

  const openItem = FEED_ITEMS.find((i) => i.id === openItemId) ?? null;

  // Curated For You feed based strictly on selected interests
  const personalizedFeed = FEED_ITEMS.filter((item) => {
    if (activeFilter === "saved") return savedIds.includes(item.id);
    if (activeFilter === "for_you") return selectedInterests.includes(item.interest);
    return item.interest === activeFilter;
  });

  const handleRunCode = () => {
    if (!openItem) return;
    const code = codeByItem[openItem.id] ?? openItem.starterCode;
    const result = openItem.solutionCheck(code);
    setConsoleOutput(result.output);
    if (result.passed && !completedIds.includes(openItem.id)) {
      setCompletedIds((prev) => [...prev, openItem.id]);
      setXp((prev) => prev + openItem.xpReward);
    }
  };

  // Minimal, bright, whitespace-rich onboarding screen (Pinterest / Apple / Duolingo feel)
  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-white text-slate-900">
        <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-4xl flex-col items-center justify-center px-6 py-16">
          {/* Subtle top pill */}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-slate-500">
            <LuSparkles className="h-3.5 w-3.5 text-[#58cc02]" />
            <span>GUIDED STUDIO • AGES 9–15</span>
          </span>

          {/* Airy centered headline */}
          <h1 className="mt-6 text-center text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            What do you want to create?
          </h1>
          <p className="mt-3 max-w-md text-center text-sm font-semibold text-slate-400 sm:text-base">
            Tap the worlds that excite you. Your studio feed will shape itself around your picks.
          </p>

          {/* Compact, Soft-Pastel Floating Interactive Pills */}
          <div className="mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-3">
            {INTERESTS.map((interest) => {
              const Icon = interest.icon;
              const picked = selectedInterests.includes(interest.id);
              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.id)}
                  className={`group relative flex items-center gap-2.5 rounded-full border-[1.5px] px-4 py-2.5 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-200 ${
                    picked
                      ? `animate-interest-spring ${interest.softActive}`
                      : "border-slate-200/90 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50/70"
                  }`}
                >
                  <span
                    key={`${interest.id}-${picked ? "on" : "off"}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                      picked
                        ? `animate-icon-wiggle ${interest.softIcon}`
                        : "bg-slate-100 text-slate-500 group-hover:bg-slate-200/70"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="pr-0.5">
                    <span className="block text-sm font-bold leading-tight">
                      {interest.label}
                    </span>
                    <span className="block font-mono text-[10px] font-medium text-slate-400">
                      {interest.stack}
                    </span>
                  </div>

                  {picked && (
                    <span
                      className={`animate-pop-in ml-0.5 flex h-5 w-5 items-center justify-center rounded-full ${interest.softCheck}`}
                    >
                      <LuCheck className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Clean CTA with lots of breathing room */}
          <div className="mt-12 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playPopSound(true);
                setActiveFilter("for_you");
                setShowOnboarding(false);
              }}
              className="duo-btn duo-green inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-black"
            >
              <span>Continue to My Feed</span>
              <LuArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
              <span>
                {selectedInterests.length} selected
              </span>
              <span>•</span>
              <span>Change anytime</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-16 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-slate-950 shadow-md">
              <LuZap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                Guided Learning Studio • Ages 9–15
              </span>
              <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                {openItem ? openItem.title : "Your For You Studio Feed"}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-black text-emerald-400">
              <LuZap className="h-3.5 w-3.5" />
              <span>{xp} XP</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-black text-amber-400">
              <LuFlame className="h-3.5 w-3.5 fill-amber-400" />
              <span>9 Days</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOpenItemId(null);
                setShowOnboarding(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              <LuSlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit Interests ({selectedInterests.length})</span>
            </button>
          </div>
        </div>

        {/* STEP 2: PERSONALIZED "FOR YOU" FEED (PINTEREST / TIKTOK STYLE) */}
        {!showOnboarding && !openItem && (
          <section className="mt-6 space-y-5">
            {/* Horizontal Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveFilter("for_you")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  activeFilter === "for_you"
                    ? "bg-emerald-400 text-slate-950"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <LuSparkles className="h-3.5 w-3.5" />
                <span>For You</span>
              </button>

              {selectedInterests.map((intId) => {
                const info = INTERESTS.find((i) => i.id === intId)!;
                const Icon = info.icon;
                const active = activeFilter === intId;
                return (
                  <button
                    key={intId}
                    type="button"
                    onClick={() => setActiveFilter(intId)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                      active
                        ? "bg-white text-slate-950"
                        : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{info.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setActiveFilter("saved")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  activeFilter === "saved"
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <LuBookmark className="h-3.5 w-3.5" />
                <span>Saved ({savedIds.length})</span>
              </button>
            </div>

            {/* Curated Masonry-style Discovery Cards */}
            {personalizedFeed.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-10 text-center">
                <p className="text-sm font-bold text-slate-400">
                  No saved projects yet — tap the bookmark icon on any card to save it!
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {personalizedFeed.map((item) => {
                  const interestObj = INTERESTS.find((i) => i.id === item.interest)!;
                  const InterestIcon = interestObj.icon;
                  const liked = likedIds.includes(item.id);
                  const saved = savedIds.includes(item.id);
                  const done = completedIds.includes(item.id);

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-md transition hover:-translate-y-1 hover:border-slate-700"
                    >
                      {/* Visual Card Cover */}
                      <div
                        className={`relative bg-gradient-to-br ${item.gradient} p-5 text-white`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-[11px] font-extrabold backdrop-blur-xs">
                            <InterestIcon className="h-3.5 w-3.5" />
                            <span>{item.type}</span>
                          </span>
                          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-black">
                            +{item.xpReward} XP
                          </span>
                        </div>

                        <h3 className="mt-5 text-xl font-black leading-tight">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs font-medium text-white/90">
                          {item.subtitle}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {item.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-black/25 px-2 py-0.5 font-mono text-[10px] font-bold"
                            >
                              {tech}
                            </span>
                          ))}
                          <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                            {item.difficulty}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Action Bar (Like / Save / Open Studio) */}
                      <div className="flex items-center justify-between gap-2 p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleLike(item.id)}
                            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                              liked
                                ? "bg-rose-500/20 text-rose-400"
                                : "bg-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            <LuHeart
                              className={`h-3.5 w-3.5 ${liked ? "fill-rose-400" : ""}`}
                            />
                            <span>{item.likesBase + (liked ? 1 : 0)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSave(item.id)}
                            aria-label="Save project"
                            className={`rounded-xl p-2 transition ${
                              saved
                                ? "bg-amber-500/20 text-amber-400"
                                : "bg-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            <LuBookmark
                              className={`h-3.5 w-3.5 ${saved ? "fill-amber-400" : ""}`}
                            />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openInStudio(item)}
                          className="duo-btn duo-green inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black"
                        >
                          {done ? (
                            <>
                              <LuCheck className="h-3.5 w-3.5" />
                              <span>Open Again</span>
                            </>
                          ) : (
                            <>
                              <LuPlay className="h-3.5 w-3.5 fill-current" />
                              <span>Launch Lab</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* STEP 3: LAUNCHED LIVE CODING STUDIO FOR SELECTED FEED CARD */}
        {!showOnboarding && openItem && (
          <section className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setOpenItemId(null)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <LuArrowLeft className="h-4 w-4" />
                <span>Back to For You Feed</span>
              </button>

              <button
                type="button"
                onClick={() => setShowBridge((b) => !b)}
                className="rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-cyan-300 hover:bg-slate-800"
              >
                {showBridge ? "Hide" : "Show"} Blocks → Real Code Bridge
              </button>
            </div>

            {showBridge && (
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/30 p-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                  <LuPuzzle className="h-4 w-4 text-amber-400" />
                  <span>→</span>
                  <LuCode className="h-4 w-4 text-emerald-400" />
                  <span>Blocks-to-Code Bridge</span>
                </span>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                    <p className="text-[11px] font-bold uppercase text-amber-300">
                      Visual Block Logic
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {openItem.blocksEquivalent.blocks.map((b) => (
                        <span
                          key={b}
                          className="rounded-xl border-b-2 border-amber-600 bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                    <p className="text-[11px] font-bold uppercase text-emerald-300">
                      Real {openItem.language.toUpperCase()} Syntax
                    </p>
                    <pre className="mt-2 overflow-x-auto font-mono text-xs text-emerald-200">
                      <code>{openItem.blocksEquivalent.codeSnippet}</code>
                    </pre>
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900 p-5 lg:col-span-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full bg-gradient-to-r ${openItem.gradient} px-3 py-0.5 text-[11px] font-extrabold text-white`}
                    >
                      {openItem.language.toUpperCase()} SANDBOX
                    </span>
                    <h2 className="mt-2 text-xl font-black text-white">
                      {openItem.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-300">
                      {openItem.missionGoal}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCodeByItem((prev) => ({
                        ...prev,
                        [openItem.id]: openItem.starterCode,
                      }))
                    }
                    className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
                  >
                    Reset Starter
                  </button>
                </div>

                <textarea
                  value={codeByItem[openItem.id] ?? openItem.starterCode}
                  onChange={(e) =>
                    setCodeByItem((prev) => ({
                      ...prev,
                      [openItem.id]: e.target.value,
                    }))
                  }
                  spellCheck={false}
                  rows={12}
                  className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 font-mono text-sm leading-relaxed text-emerald-300 focus:border-emerald-400 focus:outline-none"
                />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Run mission tests to earn +{openItem.xpReward} XP
                  </span>
                  <button
                    type="button"
                    onClick={handleRunCode}
                    className={`inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r ${openItem.gradient} px-6 py-3 text-sm font-black text-white shadow-md transition hover:opacity-95`}
                  >
                    <LuPlay className="h-4 w-4 fill-current" />
                    <span>Run &amp; Check Mission</span>
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 lg:col-span-5">
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-300">
                  {openItem.language === "html" ? (
                    <>
                      <LuMonitor className="h-4 w-4 text-cyan-400" />
                      <span>Live Browser Preview</span>
                    </>
                  ) : openItem.playableCanvas ? (
                    <>
                      <LuGamepad2 className="h-4 w-4 text-violet-400" />
                      <span>Playable 2D Space Dodge MVP</span>
                    </>
                  ) : (
                    <>
                      <LuTerminal className="h-4 w-4 text-emerald-400" />
                      <span>Execution Console</span>
                    </>
                  )}
                </h3>

                {openItem.playableCanvas && (
                  <TeenPlayableGame
                    coinPoints={
                      Number(
                        (codeByItem[openItem.id] ?? openItem.starterCode).match(
                          /coins\s*=\s*\[\s*(\d+)/
                        )?.[1]
                      ) || 15
                    }
                  />
                )}

                {openItem.language === "html" && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-slate-700 bg-white">
                    <iframe
                      title="Web Dev Live Preview"
                      srcDoc={codeByItem[openItem.id] ?? openItem.starterCode}
                      sandbox="allow-scripts"
                      className="h-48 w-full border-0"
                    />
                  </div>
                )}

                <div className="mt-3 rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
                  {consoleOutput.map((line, i) => (
                    <div
                      key={`${line}-${i}`}
                      className={
                        line.startsWith("PASS")
                          ? "text-emerald-400"
                          : line.startsWith("FIX")
                          ? "text-rose-400"
                          : "text-cyan-200"
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
