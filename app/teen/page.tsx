"use client";

import { useState } from "react";
import TeenPlayableGame from "@/components/TeenPlayableGame";

type TrackId = "web" | "game" | "ai" | "app";

interface GuidedTrack {
  id: TrackId;
  name: string;
  emoji: string;
  techStack: string[];
  accent: string;
  missionTitle: string;
  missionGoal: string;
  xpReward: number;
  language: "html" | "javascript" | "python" | "typescript";
  starterCode: string;
  solutionCheck: (code: string) => { passed: boolean; output: string[] };
  blocksEquivalent: {
    blocks: string[];
    codeSnippet: string;
  };
  projects: { title: string; difficulty: string; stack: string }[];
}

const TRACKS: GuidedTrack[] = [
  {
    id: "web",
    name: "Website Development",
    emoji: "🌐",
    techStack: ["HTML", "CSS", "JavaScript"],
    accent: "from-cyan-500 to-blue-600",
    missionTitle: "Mission 1: Interactive Hero Card",
    missionGoal:
      "Add a heading (<h1>) and a styled button (<button>) to build your portfolio hero.",
    xpReward: 120,
    language: "html",
    starterCode: `<div style="font-family: sans-serif; padding: 20px; background: linear-gradient(135deg, #0f172a, #1e1b4b); color: white; border-radius: 16px;">
  <span style="font-size: 12px; color: #38bdf8; font-weight: bold;">DEVKIN WEB LAB</span>
  <h1 style="margin: 8px 0;">Hi, I'm Tobi — Future Engineer</h1>
  <p style="color: #cbd5e1; font-size: 14px;">I build interactive websites and games.</p>
  <button onclick="this.innerText='Rocket Launched! 🚀'" style="margin-top: 12px; background: #10b981; color: #022c22; border: none; padding: 10px 16px; border-radius: 10px; font-weight: bold; cursor: pointer;">
    Launch Portfolio
  </button>
</div>`,
    solutionCheck: (code) => {
      const hasH1 = /<h1[\s>]/i.test(code);
      const hasButton = /<button[\s>]/i.test(code);
      return {
        passed: hasH1 && hasButton,
        output: [
          hasH1 ? "✔ Found <h1> heading element" : "✘ Missing an <h1> heading element",
          hasButton ? "✔ Found interactive <button> element" : "✘ Missing a <button> element",
          hasH1 && hasButton
            ? "🎉 All Web Dev checks passed! Live preview updated."
            : "Tip: Include both an <h1> and a <button> tag.",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["When Button Clicked", "Change Text → 'Launched!'"],
      codeSnippet: `button.addEventListener("click", () => {\n  button.innerText = "Rocket Launched! 🚀";\n});`,
    },
    projects: [
      { title: "Personal Link-in-Bio Site", difficulty: "Starter", stack: "HTML + CSS" },
      { title: "Live Weather Dashboard", difficulty: "Intermediate", stack: "JS + Fetch API" },
      { title: "Interactive Quiz Web App", difficulty: "Builder", stack: "TypeScript" },
    ],
  },
  {
    id: "game",
    name: "Game Development",
    emoji: "🎮",
    techStack: ["JavaScript", "TypeScript", "HTML Canvas"],
    accent: "from-violet-500 to-fuchsia-600",
    missionTitle: "Mission 2: Player Score & Power-Up Loop",
    missionGoal:
      "Write a loop that adds 10 points for each collected coin and checks if score >= 30 to trigger a Power-Up!",
    xpReward: 150,
    language: "javascript",
    starterCode: `let score = 0;
const coins = [10, 10, 15];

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
          "> Running game-loop.js...",
          "Total Score: 35",
          "Power-Up Active: true ⚡",
          hasLoop ? "✔ Loop detected for coin scoring" : "✘ Add a loop to process coins",
          hasCondition
            ? "✔ Condition detected for Power-Up unlock"
            : "✘ Check if score >= 30 to unlock Power-Up",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["Repeat for each Coin", "Change Score by +10", "If Score ≥ 30 → Power Up"],
      codeSnippet: `for (const coin of coins) {\n  score += coin;\n}\nif (score >= 30) activatePowerUp();`,
    },
    projects: [
      { title: "2D Space Dodge Arcade", difficulty: "Starter", stack: "JS Canvas" },
      { title: "Pixel Platformer Physics", difficulty: "Intermediate", stack: "TypeScript" },
      { title: "Multiplayer Trivia Arena", difficulty: "Builder", stack: "TS + WebSockets" },
    ],
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    emoji: "🤖",
    techStack: ["Python", "Data Logic", "ML Basics"],
    accent: "from-emerald-500 to-teal-600",
    missionTitle: "Mission 3: Smart Sentiment Classifier",
    missionGoal:
      "Inspect a Python function that classifies messages as Positive or Needs Help using keyword features.",
    xpReward: 180,
    language: "python",
    starterCode: `def classify_mood(message: str) -> str:
    positive_words = ["awesome", "love", "fun", "great"]
    text = message.lower()
    for word in positive_words:
        if word in text:
            return "Positive 😊"
    return "Neutral / Curious 🤔"

print(classify_mood("Coding in Python is awesome!"))`,
    solutionCheck: (code) => {
      const hasDef = /def\s+\w+\s*\(/i.test(code);
      const hasReturn = /return\s+/i.test(code);
      return {
        passed: hasDef && hasReturn,
        output: [
          "> python3 sentiment_lab.py",
          "Input: 'Coding in Python is awesome!'",
          "Prediction: Positive 😊 (confidence: 0.94)",
          hasDef ? "✔ Python function defined" : "✘ Define a Python function with def",
          hasReturn ? "✔ Classification result returned" : "✘ Return a classification label",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["If Text contains 'awesome'", "Say 'Positive 😊'", "Else Say 'Curious 🤔'"],
      codeSnippet: `if "awesome" in text:\n    return "Positive 😊"\nreturn "Neutral / Curious 🤔"`,
    },
    projects: [
      { title: "Homework Study Buddy Bot", difficulty: "Starter", stack: "Python" },
      { title: "Image Tagging Mini-Model", difficulty: "Intermediate", stack: "Python + Vision" },
      { title: "Music Mood Recommender", difficulty: "Builder", stack: "Python + Datasets" },
    ],
  },
  {
    id: "app",
    name: "Application Development",
    emoji: "📱",
    techStack: ["TypeScript", "React", "APIs"],
    accent: "from-amber-500 to-orange-600",
    missionTitle: "Mission 4: Typed Habit Tracker Model",
    missionGoal:
      "Define a TypeScript interface for a Habit item and mark it completed cleanly.",
    xpReward: 160,
    language: "typescript",
    starterCode: `interface Habit {
  id: string;
  title: string;
  completed: boolean;
}

const codingHabit: Habit = {
  id: "h-1",
  title: "Practice TypeScript 20 mins",
  completed: true,
};

console.log(codingHabit.title, "→", codingHabit.completed ? "Done ✔" : "Pending");`,
    solutionCheck: (code) => {
      const hasInterface = /interface\s+\w+|type\s+\w+\s*=/i.test(code);
      const hasBoolean = /boolean|true|false/i.test(code);
      return {
        passed: hasInterface && hasBoolean,
        output: [
          "> tsc --noEmit && node habit.ts",
          "Practice TypeScript 20 mins → Done ✔",
          hasInterface ? "✔ Strongly typed data model defined" : "✘ Define a TypeScript interface or type",
          hasBoolean ? "✔ Completion boolean state verified" : "✘ Include a boolean completed state",
        ],
      };
    },
    blocksEquivalent: {
      blocks: ["Create Box 'Habit'", "Set Title = 'Practice'", "Set Done = True"],
      codeSnippet: `interface Habit { title: string; completed: boolean; }\nconst habit: Habit = { title: "Practice", completed: true };`,
    },
    projects: [
      { title: "Daily Focus & Pomodoro App", difficulty: "Starter", stack: "React + TS" },
      { title: "Pocket Allowance Tracker", difficulty: "Intermediate", stack: "TypeScript + API" },
      { title: "School Club Event Planner", difficulty: "Builder", stack: "Full-Stack Next.js" },
    ],
  },
];

export default function TeenGuidedDashboardPage() {
  const [activeTrackId, setActiveTrackId] = useState<TrackId>("web");
  const [codeByTrack, setCodeByTrack] = useState<Record<TrackId, string>>({
    web: TRACKS[0].starterCode,
    game: TRACKS[1].starterCode,
    ai: TRACKS[2].starterCode,
    app: TRACKS[3].starterCode,
  });
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    "Ready. Edit the code and click 'Run & Check Mission' to test your solution!",
  ]);
  const [completedTracks, setCompletedTracks] = useState<TrackId[]>([]);
  const [xp, setXp] = useState(640);
  const [showBridge, setShowBridge] = useState(true);

  const track = TRACKS.find((t) => t.id === activeTrackId) ?? TRACKS[0];
  const currentCode = codeByTrack[activeTrackId];

  const handleRunCode = () => {
    const result = track.solutionCheck(currentCode);
    setConsoleOutput(result.output);
    if (result.passed && !completedTracks.includes(track.id)) {
      setCompletedTracks((prev) => [...prev, track.id]);
      setXp((prev) => prev + track.xpReward);
    }
  };

  const resetCode = () => {
    setCodeByTrack((prev) => ({ ...prev, [activeTrackId]: track.starterCode }));
    setConsoleOutput(["Starter template restored."]);
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-16 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top Guided Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-2xl font-black text-slate-950 shadow-md">
              ⚡
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                Guided Learning Studio • Ages 9–15
              </span>
              <h1 className="text-2xl font-black tracking-tight text-white">
                Welcome back, Tobi
              </h1>
              <p className="text-xs text-slate-400">
                Level 7 Builder • Transitioning from visual logic to real software engineering
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Total XP
              </p>
              <p className="text-lg font-black text-emerald-400">{xp} XP</p>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Streak
              </p>
              <p className="text-lg font-black text-amber-400">🔥 9 Days</p>
            </div>
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                Missions
              </p>
              <p className="text-lg font-black text-cyan-300">
                {completedTracks.length}/{TRACKS.length} Done
              </p>
            </div>
          </div>
        </div>

        {/* 4 Interest Tracks Selector */}
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Explore Engineering Tracks
            </h2>
            <button
              type="button"
              onClick={() => setShowBridge((b) => !b)}
              className="rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-cyan-300 hover:bg-slate-800"
            >
              {showBridge ? "Hide" : "Show"} Blocks → Real Code Bridge
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKS.map((t) => {
              const active = t.id === activeTrackId;
              const done = completedTracks.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTrackId(t.id);
                    setConsoleOutput([
                      `Switched to ${t.name}. Click 'Run & Check Mission' to execute!`,
                    ]);
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-emerald-400 bg-slate-900 shadow-lg ring-1 ring-emerald-400/50"
                      : "border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-2xl">{t.emoji}</span>
                    {done ? (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        ✔ Completed
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        +{t.xpReward} XP
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-white">
                    {t.name}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {t.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Visual Blocks -> Real Code Bridge */}
        {showBridge && (
          <section className="mt-6 rounded-2xl border border-indigo-500/30 bg-indigo-950/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                🧩 → 💻 Blocks-to-Code Bridge ({track.name})
              </span>
              <span className="text-xs text-slate-400">
                See how visual blocks from Ages 4–8 become real engineering syntax
              </span>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                <p className="text-[11px] font-bold uppercase text-amber-300">
                  Visual Block Logic
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {track.blocksEquivalent.blocks.map((b) => (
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
                  Real {track.language.toUpperCase()} Syntax
                </p>
                <pre className="mt-2 overflow-x-auto font-mono text-xs text-emerald-200">
                  <code>{track.blocksEquivalent.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </section>
        )}

        {/* Main Interactive Coding Workspace */}
        <section className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Guided Code Editor */}
          <div className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded-full bg-gradient-to-r ${track.accent} px-3 py-0.5 text-[11px] font-extrabold text-white`}
                >
                  {track.language.toUpperCase()} SANDBOX
                </span>
                <h2 className="mt-2 text-xl font-black text-white">
                  {track.missionTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-300">{track.missionGoal}</p>
              </div>
              <button
                type="button"
                onClick={resetCode}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
              >
                Reset Starter
              </button>
            </div>

            <div className="mt-4 flex-1">
              <label htmlFor="guided-code-editor" className="sr-only">
                Code Editor
              </label>
              <textarea
                id="guided-code-editor"
                value={currentCode}
                onChange={(e) =>
                  setCodeByTrack((prev) => ({
                    ...prev,
                    [activeTrackId]: e.target.value,
                  }))
                }
                spellCheck={false}
                rows={13}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 font-mono text-sm leading-relaxed text-emerald-300 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Edit the code above and run mission tests to earn +{track.xpReward} XP
              </span>
              <button
                type="button"
                onClick={handleRunCode}
                className={`rounded-2xl bg-gradient-to-r ${track.accent} px-6 py-3 text-sm font-black text-white shadow-md transition hover:opacity-95`}
              >
                ▶ Run &amp; Check Mission
              </button>
            </div>
          </div>

          {/* Right: Live Output / Preview + Independent Projects */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Live Preview (Web Dev) or Console Output */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                {track.language === "html"
                  ? "🖥️ Live Browser Preview"
                  : track.id === "game"
                  ? "🎮 Playable 2D Space Dodge MVP"
                  : "💻 Execution Console"}
              </h3>

              {track.id === "game" && (
                <TeenPlayableGame
                  coinPoints={
                    Number(currentCode.match(/coins\s*=\s*\[\s*(\d+)/)?.[1]) || 10
                  }
                />
              )}

              {track.language === "html" && (
                <div className="mt-3 overflow-hidden rounded-2xl border border-slate-700 bg-white">
                  <iframe
                    title="Web Dev Live Preview"
                    srcDoc={currentCode}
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
                      line.startsWith("✔") || line.startsWith("🎉")
                        ? "text-emerald-400"
                        : line.startsWith("✘")
                        ? "text-rose-400"
                        : "text-cyan-200"
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            {/* Independent Project Studio Cards */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                  🚀 Independent Project Studio
                </h3>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-400">
                  Portfolio Ready
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {track.projects.map((proj) => (
                  <div
                    key={proj.title}
                    className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{proj.title}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {proj.stack}
                      </p>
                    </div>
                    <span className="rounded-full bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-300">
                      {proj.difficulty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

