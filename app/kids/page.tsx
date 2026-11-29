"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { INTEREST_OPTIONS, KIDS_LESSONS } from "@/lib/kidsCurriculum";
import { speakNarration, stopNarration } from "@/lib/narration";
import { playPopSound } from "@/lib/sounds";
import { KidsInterest, LearnerProgressState, ProficiencyLevel } from "@/lib/types";
import KidsConceptCards from "@/components/KidsConceptCards";
import PlayableKidsGames from "@/components/PlayableKidsGames";

type KidsSection =
  | "adventures"
  | "learn"
  | "play"
  | "projects"
  | "rewards"
  | "achievements";

const SECTION_TABS: {
  id: KidsSection;
  label: string;
  emoji: string;
  activeCls: string;
  narration: string;
}[] = [
  {
    id: "adventures",
    label: "My Adventures",
    emoji: "🗺️",
    activeCls: "duo-green",
    narration: "Welcome to your Adventure Path! Tap the glowing green circle to start!",
  },
  {
    id: "play",
    label: "Play Games",
    emoji: "🎮",
    activeCls: "duo-blue",
    narration: "Game time! Pick any playable coding game to earn bonus XP!",
  },
  {
    id: "learn",
    label: "Learn",
    emoji: "💡",
    activeCls: "duo-purple",
    narration: "Tap the picture cards to see how variables, loops, and rules work!",
  },
  {
    id: "projects",
    label: "My Projects",
    emoji: "🎨",
    activeCls: "duo-gold",
    narration: "Look at all the awesome block creations you saved!",
  },
  {
    id: "rewards",
    label: "My Rewards",
    emoji: "🎁",
    activeCls: "duo-red",
    narration: "Use your shiny gems to dress up Pip the Fox!",
  },
  {
    id: "achievements",
    label: "Achievements",
    emoji: "🏆",
    activeCls: "duo-gold",
    narration: "Woohoo! Check out your badges, stars, and streak!",
  },
];

const LEVEL_OPTIONS: {
  id: ProficiencyLevel;
  label: string;
  stars: string;
}[] = [
  { id: "beginner", label: "Beginner", stars: "⭐" },
  { id: "intermediate", label: "Intermediate", stars: "⭐⭐" },
  { id: "expert", label: "Expert", stars: "⭐⭐⭐" },
];

const PIP_HATS = [
  { id: "none", label: "Classic Pip", emoji: "🦊", hat: "", cost: 0 },
  { id: "crown", label: "Royal Crown", emoji: "👑", hat: "👑", cost: 20 },
  { id: "astro", label: "Space Helmet", emoji: "🚀", hat: "🧑‍🚀", cost: 35 },
  { id: "wizard", label: "Code Wizard", emoji: "🎩", hat: "🎩", cost: 50 },
];

// Duolingo S-curve horizontal offsets for path nodes
const PATH_OFFSETS = [
  "translate-x-0",
  "-translate-x-10 sm:-translate-x-16",
  "translate-x-10 sm:translate-x-16",
  "translate-x-0",
];

const DEFAULT_PROGRESS: LearnerProgressState = {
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
      earnedAt: "",
    },
  ],
  completedLessons: {},
  savedPrograms: {},
  unlockedLessonIds: ["seq-1"],
  projects: [
    {
      id: "proj-dance",
      title: "Pip's Happy Dance",
      blocks: ["move_right", "jump", "sparkle", "sound"],
      createdAt: "",
      emoji: "🦊",
    },
  ],
};

export default function KidsDashboardPage() {
  const [activeSection, setActiveSection] = useState<KidsSection>("adventures");
  const [progress, setProgress] = useState<LearnerProgressState>(DEFAULT_PROGRESS);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pipMessage, setPipMessage] = useState(
    "Hi Maya! Tap the glowing green circle on your path — or jump into Play Games!"
  );
  const [selectedHat, setSelectedHat] = useState("none");
  const [gamesWonToday, setGamesWonToday] = useState(0);

  useEffect(() => {
    fetch("/api/kids/progress")
      .then((r) => r.json())
      .then((data) => {
        if (data.progress) setProgress(data.progress);
      })
      .catch(() => {});

    return () => stopNarration();
  }, []);

  const say = (text: string) => {
    setPipMessage(text);
    speakNarration(text, audioEnabled);
  };

  const handleLevelChange = async (level: ProficiencyLevel) => {
    if (!progress) return;
    playPopSound(audioEnabled);
    setProgress({ ...progress, level });
    say(`Switched to ${level} level!`);
    await fetch("/api/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preferences", level }),
    });
  };

  const toggleInterest = async (interest: KidsInterest) => {
    if (!progress) return;
    playPopSound(audioEnabled);
    const exists = progress.selectedInterests.includes(interest);
    const next = exists
      ? progress.selectedInterests.filter((i) => i !== interest)
      : [...progress.selectedInterests, interest];
    const safeNext: KidsInterest[] = next.length > 0 ? next : [interest];
    setProgress({ ...progress, selectedInterests: safeNext });
    await fetch("/api/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preferences", selectedInterests: safeNext }),
    });
  };

  const handleEarnGameXp = (xpGain: number, coinGain: number) => {
    setGamesWonToday((g) => g + 1);
    setProgress((prev) =>
      prev
        ? { ...prev, xp: prev.xp + xpGain, coins: prev.coins + coinGain }
        : prev
    );
    say(`Woohoo! You won the mini-game and earned ${xpGain} XP!`);
  };

  const level = progress?.level ?? "beginner";
  const selectedInterests = progress?.selectedInterests ?? ["space", "animals"];
  const unlockedIds = progress?.unlockedLessonIds ?? ["seq-1"];
  const completedMap = progress?.completedLessons ?? {};
  const activeHatObj = PIP_HATS.find((h) => h.id === selectedHat) ?? PIP_HATS[0];

  // Determine the next active lesson node on the path
  const nextActiveLessonId =
    KIDS_LESSONS.find(
      (l) => unlockedIds.includes(l.id) && !completedMap[l.id]
    )?.id ?? KIDS_LESSONS[0].id;

  const dailyXpProgress = Math.min(100, Math.round(((progress?.xp ?? 40) / 100) * 100));

  return (
    <div
      className={`min-h-screen bg-[#f7f7f7] pb-16 ${
        reducedMotion ? "reduced-motion" : ""
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        {/* Duolingo-style Top Gamification HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#e5e5e5] bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#58cc02] text-2xl shadow-[0_3px_0_#46a302]">
              👧🏽
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#58cc02]">
                Kids Mode • Ages 4–8
              </p>
              <h1 className="text-xl font-black text-[#3c3c3c]">
                {progress?.learnerName ?? "Maya"}&apos;s Path
              </h1>
            </div>
          </div>

          {/* Streak / Gems / Hearts */}
          <div className="flex flex-wrap items-center gap-4 text-sm font-black">
            <span className="flex items-center gap-1 text-[#ff9600]">
              🔥 {progress?.streakDays ?? 4}
            </span>
            <span className="flex items-center gap-1 text-[#1cb0f6]">
              💎 {progress?.coins ?? 25}
            </span>
            <span className="flex items-center gap-1 text-[#ffc800]">
              ⭐ {progress?.stars ?? 3}
            </span>
            <span className="flex items-center gap-1 text-[#ff4b4b]">
              ❤️ 5
            </span>
          </div>

          {/* Accessibility & Audio */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakNarration(pipMessage, true)}
              className="duo-btn duo-blue rounded-xl px-3 py-1.5 text-xs font-black"
            >
              🔊 Replay
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !audioEnabled;
                setAudioEnabled(next);
                if (!next) stopNarration();
              }}
              className="duo-btn duo-white rounded-xl px-3 py-1.5 text-xs font-black"
            >
              {audioEnabled ? "🔈 On" : "🔇 Off"}
            </button>
            <button
              type="button"
              onClick={() => setReducedMotion((r) => !r)}
              className="duo-btn duo-white rounded-xl px-3 py-1.5 text-xs font-black"
            >
              {reducedMotion ? "🧘 Calm" : "✨ Motion"}
            </button>
          </div>
        </div>

        {/* 6 Tactile Duolingo Section Pills */}
        <nav
          aria-label="Kids Mode Sections"
          className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {SECTION_TABS.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playPopSound(audioEnabled);
                  setActiveSection(tab.id);
                  say(tab.narration);
                }}
                className={`duo-btn flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-black ${
                  active ? tab.activeCls : "duo-white"
                }`}
              >
                <span className="text-xl">{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Main Content Area */}
        <section className="mt-6">
          {/* 1. MY ADVENTURES — DUOLINGO WINDING SKILL PATH */}
          {activeSection === "adventures" && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left/Center: Unit Banner + Winding Path */}
              <div className="lg:col-span-8">
                {/* Iconic Duolingo Unit Header Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#58cc02] p-5 text-white shadow-[0_5px_0_#46a302]">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-white/85">
                      UNIT 1 • {level.toUpperCase()} TRACK
                    </p>
                    <h2 className="mt-0.5 text-2xl font-black">
                      Think Like a Little Coder!
                    </h2>
                    <p className="mt-0.5 text-sm font-bold text-white/90">
                      Sequencing, Magic Boxes, Loops &amp; Smart Sensors
                    </p>
                  </div>
                  <Link
                    href={`/kids/engine?lesson=${nextActiveLessonId}`}
                    className="duo-btn duo-white rounded-2xl px-4 py-2.5 text-xs font-black text-[#58cc02]"
                  >
                    📖 GUIDEBOOK
                  </Link>
                </div>

                {/* Winding Vertical S-Curve Path */}
                <div className="relative mt-6 flex flex-col items-center gap-9 rounded-3xl border-2 border-[#e5e5e5] bg-white px-6 py-10">
                  {KIDS_LESSONS.map((lesson, idx) => {
                    const isUnlocked = unlockedIds.includes(lesson.id);
                    const isCompleted = Boolean(completedMap[lesson.id]);
                    const isCurrent = lesson.id === nextActiveLessonId;
                    const offsetCls = PATH_OFFSETS[idx % PATH_OFFSETS.length];
                    const matchesInterest = selectedInterests.includes(lesson.interest);

                    return (
                      <div
                        key={lesson.id}
                        className={`relative flex flex-col items-center ${offsetCls}`}
                      >
                        {/* Floating Duolingo "START" Bubble on Active Node */}
                        {isCurrent && (
                          <div className="animate-bounce-gentle mb-2 rounded-xl border-2 border-[#e5e5e5] bg-white px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#58cc02] shadow-sm">
                            START
                          </div>
                        )}

                        {isUnlocked ? (
                          <Link
                            href={`/kids/engine?lesson=${lesson.id}`}
                            onClick={() => playPopSound(audioEnabled)}
                            className={`duo-btn relative flex h-24 w-24 items-center justify-center rounded-full text-4xl ${
                              isCompleted
                                ? "duo-gold"
                                : isCurrent
                                ? "duo-green ring-8 ring-[#58cc02]/20"
                                : "duo-blue"
                            }`}
                          >
                            <span>{lesson.challenge.characterEmoji}</span>
                            {isCompleted && (
                              <span className="absolute -bottom-2 rounded-full bg-white px-2 py-0.5 text-xs font-black text-amber-500 shadow-xs">
                                ⭐⭐⭐
                              </span>
                            )}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              say(
                                "Complete the green circle above first to unlock this step!"
                              )
                            }
                            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#e5e5e5] text-3xl text-[#afafaf] shadow-[0_6px_0_#cfcfcf]"
                          >
                            🔒
                          </button>
                        )}

                        {/* Node Label Pill */}
                        <div className="mt-3 text-center">
                          <p className="text-sm font-black text-[#3c3c3c]">
                            {lesson.title}
                          </p>
                          <div className="mt-1 flex items-center justify-center gap-1.5">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-600">
                              {lesson.concept}
                            </span>
                            {matchesInterest && (
                              <span className="rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-black text-pink-700">
                                ★ Favorite
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Treasure Chest at End of Unit */}
                  <button
                    type="button"
                    onClick={() => {
                      playPopSound(audioEnabled);
                      setActiveSection("play");
                      say("Bonus Chest! Play a fun mini-game to earn extra XP!");
                    }}
                    className="duo-btn duo-purple mt-2 flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-black"
                  >
                    <span className="text-2xl">🎁</span>
                    <span>Bonus Mini-Game Chest!</span>
                  </button>
                </div>
              </div>

              {/* Right Sidebar: Pip Companion + Daily Quests + Level & Interests */}
              <div className="space-y-5 lg:col-span-4">
                {/* Pip Companion Speech Card */}
                <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => say(pipMessage)}
                      className="animate-float-slow relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#ff9600] text-4xl shadow-[0_4px_0_#cc7800]"
                    >
                      <span>🦊</span>
                      {activeHatObj.hat && (
                        <span className="absolute -top-3 text-xl">
                          {activeHatObj.hat}
                        </span>
                      )}
                    </button>
                    <div>
                      <span className="text-[11px] font-black uppercase text-[#ff9600]">
                        Pip the Fox
                      </span>
                      <p className="text-sm font-extrabold leading-snug text-[#3c3c3c]">
                        &ldquo;{pipMessage}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                {/* Duolingo-style Daily Quests Card */}
                <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-[#3c3c3c]">
                      Daily Quests
                    </h3>
                    <span className="text-xs font-black text-[#1cb0f6]">
                      ⚡ ACTIVE
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-black text-slate-700">
                        <span>⚡ Earn 100 XP</span>
                        <span>{progress?.xp ?? 40}/100</span>
                      </div>
                      <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-[#ffc800] transition-all"
                          style={{ width: `${dailyXpProgress}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-black text-slate-700">
                        <span>🎮 Win 1 Coding Game</span>
                        <span>{Math.min(1, gamesWonToday)}/1</span>
                      </div>
                      <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-[#58cc02] transition-all"
                          style={{ width: `${Math.min(100, gamesWonToday * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Simplified Level Picker */}
                <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5">
                  <h3 className="text-sm font-black text-[#3c3c3c]">
                    Proficiency Level
                  </h3>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {LEVEL_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleLevelChange(opt.id)}
                        className={`duo-btn rounded-2xl py-2.5 text-center text-xs font-black ${
                          level === opt.id ? "duo-gold" : "duo-white"
                        }`}
                      >
                        <div className="text-sm">{opt.stars}</div>
                        <div className="mt-0.5">{opt.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interests Picker */}
                <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5">
                  <h3 className="text-sm font-black text-[#3c3c3c]">
                    Favorite Themes
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map((item) => {
                      const selected = selectedInterests.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleInterest(item.id)}
                          className={`duo-btn rounded-xl px-3 py-1.5 text-xs font-black ${
                            selected ? "duo-blue" : "duo-white"
                          }`}
                        >
                          {item.emoji} {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PLAY GAMES — 3 PLAYABLE MVP MINI-GAMES */}
          {activeSection === "play" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#1cb0f6] p-5 text-white shadow-[0_5px_0_#1899d6]">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-white/85">
                    PLAYABLE ARCADE • MVP
                  </p>
                  <h2 className="text-2xl font-black">
                    Play &amp; Practice Coding Skills!
                  </h2>
                </div>
                <Link
                  href="/kids/engine"
                  className="duo-btn duo-white rounded-2xl px-4 py-2.5 text-xs font-black text-[#1cb0f6]"
                >
                  🧩 Open Block Maze Studio →
                </Link>
              </div>
              <PlayableKidsGames
                audioEnabled={audioEnabled}
                onEarnXp={handleEarnGameXp}
              />
            </div>
          )}

          {/* 3. LEARN */}
          {activeSection === "learn" && (
            <KidsConceptCards
              audioEnabled={audioEnabled}
              onCompanionSpeak={(msg) => setPipMessage(msg)}
            />
          )}

          {/* 4. MY PROJECTS */}
          {activeSection === "projects" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black text-[#3c3c3c]">
                  🎨 My Saved Block Creations
                </h2>
                <Link
                  href="/kids/engine"
                  className="duo-btn duo-green rounded-2xl px-5 py-2.5 text-sm font-black"
                >
                  + Build New Creation
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(progress?.projects ?? []).map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d7ffb8] text-3xl">
                        {proj.emoji}
                      </span>
                      <div>
                        <h3 className="text-lg font-black text-[#3c3c3c]">
                          {proj.title}
                        </h3>
                        <p className="text-xs font-bold text-slate-500">
                          {proj.blocks.length} visual blocks
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.blocks.map((b, i) => (
                        <span
                          key={`${b}-${i}`}
                          className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-700"
                        >
                          {b.replace(/_/g, " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. MY REWARDS */}
          {activeSection === "rewards" && (
            <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black text-[#3c3c3c]">
                  🎁 Pip&apos;s Gem Shop
                </h2>
                <span className="rounded-2xl bg-sky-100 px-4 py-2 text-sm font-black text-[#1cb0f6]">
                  💎 {progress?.coins ?? 25} Gems
                </span>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {PIP_HATS.map((hat) => {
                  const active = selectedHat === hat.id;
                  const affordable = (progress?.coins ?? 25) >= hat.cost;
                  return (
                    <button
                      key={hat.id}
                      type="button"
                      onClick={() => {
                        if (!affordable) {
                          say(`Earn ${hat.cost} gems to unlock ${hat.label}!`);
                          return;
                        }
                        playPopSound(audioEnabled);
                        setSelectedHat(hat.id);
                        say(`Pip is now wearing ${hat.label}!`);
                      }}
                      className={`duo-btn flex flex-col items-center rounded-3xl p-5 ${
                        active ? "duo-purple" : "duo-white"
                      }`}
                    >
                      <span className="text-5xl">{hat.emoji}</span>
                      <span className="mt-3 text-base font-black">{hat.label}</span>
                      <span className="mt-1 text-xs font-extrabold opacity-80">
                        {hat.cost === 0 ? "Equipped Free" : `💎 ${hat.cost} Gems`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. ACHIEVEMENTS */}
          {activeSection === "achievements" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-6">
                <h2 className="text-xl font-black text-[#3c3c3c]">🏅 Badges</h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {(progress?.badges ?? []).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-3 rounded-2xl border-2 border-[#ffc800]/50 bg-amber-50 p-3.5"
                    >
                      <span className="text-3xl">{b.icon}</span>
                      <div>
                        <p className="text-sm font-black text-[#3c3c3c]">{b.name}</p>
                        <p className="text-[11px] font-bold text-amber-700">Unlocked</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-6">
                <h2 className="text-xl font-black text-[#3c3c3c]">
                  🔥 Stats Overview
                </h2>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-orange-50 p-4">
                    <p className="text-3xl font-black text-[#ff9600]">
                      {progress?.streakDays ?? 4}
                    </p>
                    <p className="mt-1 text-xs font-black text-orange-900">Streak</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 p-4">
                    <p className="text-3xl font-black text-[#ffc800]">
                      {progress?.stars ?? 3}
                    </p>
                    <p className="mt-1 text-xs font-black text-amber-900">Stars</p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 p-4">
                    <p className="text-3xl font-black text-[#58cc02]">
                      {Object.keys(completedMap).length}/{KIDS_LESSONS.length}
                    </p>
                    <p className="mt-1 text-xs font-black text-emerald-900">Lessons</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
