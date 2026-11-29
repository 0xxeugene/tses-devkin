"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LuArrowRight,
  LuAward,
  LuBookOpen,
  LuCrown,
  LuFlame,
  LuGamepad2,
  LuGem,
  LuGift,
  LuHeart,
  LuLightbulb,
  LuLock,
  LuMap,
  LuPalette,
  LuPawPrint,
  LuPuzzle,
  LuRocket,
  LuSmile,
  LuSparkles,
  LuStar,
  LuTrophy,
  LuVolume2,
  LuVolumeX,
  LuWand,
  LuZap,
} from "react-icons/lu";
import { INTEREST_OPTIONS, KIDS_LESSONS } from "@/lib/kidsCurriculum";
import { speakNarration, stopNarration } from "@/lib/narration";
import { playPopSound } from "@/lib/sounds";
import { KidsInterest, LearnerProgressState, ProficiencyLevel } from "@/lib/types";
import { AppIcon } from "@/components/AppIcon";
import KidsConceptCards from "@/components/KidsConceptCards";
import PlayableKidsGames from "@/components/PlayableKidsGames";

type KidsSection =
  | "adventures"
  | "learn"
  | "play"
  | "projects"
  | "rewards"
  | "achievements";

const SECTION_TABS = [
  {
    id: "adventures" as const,
    label: "My Adventures",
    icon: LuMap,
    activeCls: "duo-green",
    narration: "Welcome to your Adventure Path! Tap the glowing green circle to start!",
  },
  {
    id: "play" as const,
    label: "Play Games",
    icon: LuGamepad2,
    activeCls: "duo-blue",
    narration: "Game time! Pick any playable coding game to earn bonus XP!",
  },
  {
    id: "learn" as const,
    label: "Learn",
    icon: LuLightbulb,
    activeCls: "duo-purple",
    narration: "Tap the picture cards to see how variables, loops, and rules work!",
  },
  {
    id: "projects" as const,
    label: "My Projects",
    icon: LuPalette,
    activeCls: "duo-gold",
    narration: "Look at all the awesome block creations you saved!",
  },
  {
    id: "rewards" as const,
    label: "My Rewards",
    icon: LuGift,
    activeCls: "duo-red",
    narration: "Use your shiny gems to dress up Pip the Fox!",
  },
  {
    id: "achievements" as const,
    label: "Achievements",
    icon: LuTrophy,
    activeCls: "duo-gold",
    narration: "Woohoo! Check out your badges, stars, and streak!",
  },
];

const LEVEL_OPTIONS: {
  id: ProficiencyLevel;
  label: string;
  starCount: number;
}[] = [
  { id: "beginner", label: "Beginner", starCount: 1 },
  { id: "intermediate", label: "Intermediate", starCount: 2 },
  { id: "expert", label: "Expert", starCount: 3 },
];

const PIP_HATS = [
  { id: "none", label: "Classic Pip", icon: LuPawPrint, cost: 0 },
  { id: "crown", label: "Royal Crown", icon: LuCrown, cost: 20 },
  { id: "astro", label: "Space Helmet", icon: LuRocket, cost: 35 },
  { id: "wizard", label: "Code Wizard", icon: LuWand, cost: 50 },
];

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
      icon: "star",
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
      emoji: "fox",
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
    playPopSound(audioEnabled);
    setProgress((prev) => ({ ...prev, level }));
    say(`Switched to ${level} level!`);
    await fetch("/api/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preferences", level }),
    });
  };

  const toggleInterest = async (interest: KidsInterest) => {
    playPopSound(audioEnabled);
    const exists = progress.selectedInterests.includes(interest);
    const next = exists
      ? progress.selectedInterests.filter((i) => i !== interest)
      : [...progress.selectedInterests, interest];
    const safeNext: KidsInterest[] = next.length > 0 ? next : [interest];
    setProgress((prev) => ({ ...prev, selectedInterests: safeNext }));
    await fetch("/api/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preferences", selectedInterests: safeNext }),
    });
  };

  const handleEarnGameXp = (xpGain: number, coinGain: number) => {
    setGamesWonToday((g) => g + 1);
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + xpGain,
      coins: prev.coins + coinGain,
    }));
    say(`Woohoo! You won the mini-game and earned ${xpGain} XP!`);
  };

  const level = progress.level;
  const selectedInterests = progress.selectedInterests;
  const unlockedIds = progress.unlockedLessonIds;
  const completedMap = progress.completedLessons;
  const activeHatObj = PIP_HATS.find((h) => h.id === selectedHat) ?? PIP_HATS[0];
  const ActiveHatIcon = activeHatObj.icon;

  const nextActiveLessonId =
    KIDS_LESSONS.find(
      (l) => unlockedIds.includes(l.id) && !completedMap[l.id]
    )?.id ?? KIDS_LESSONS[0].id;

  const dailyXpProgress = Math.min(100, Math.round((progress.xp / 100) * 100));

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
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#58cc02] text-white shadow-[0_3px_0_#46a302]">
              <LuSmile className="h-7 w-7" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#58cc02]">
                Kids Mode • Ages 4–8
              </p>
              <h1 className="text-xl font-black text-[#3c3c3c]">
                {progress.learnerName}&apos;s Path
              </h1>
            </div>
          </div>

          {/* Streak / Gems / Stars / Hearts */}
          <div className="flex flex-wrap items-center gap-4 text-sm font-black">
            <span className="inline-flex items-center gap-1 text-[#ff9600]">
              <LuFlame className="h-4 w-4 fill-[#ff9600]" />
              <span>{progress.streakDays}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#1cb0f6]">
              <LuGem className="h-4 w-4" />
              <span>{progress.coins}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#ffc800]">
              <LuStar className="h-4 w-4 fill-[#ffc800]" />
              <span>{progress.stars}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#ff4b4b]">
              <LuHeart className="h-4 w-4 fill-[#ff4b4b]" />
              <span>5</span>
            </span>
          </div>

          {/* Accessibility & Audio */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakNarration(pipMessage, true)}
              className="duo-btn duo-blue inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
            >
              <LuVolume2 className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !audioEnabled;
                setAudioEnabled(next);
                if (!next) stopNarration();
              }}
              className="duo-btn duo-white inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
            >
              {audioEnabled ? (
                <LuVolume2 className="h-3.5 w-3.5" />
              ) : (
                <LuVolumeX className="h-3.5 w-3.5" />
              )}
              <span>{audioEnabled ? "On" : "Off"}</span>
            </button>
            <button
              type="button"
              onClick={() => setReducedMotion((r) => !r)}
              className="duo-btn duo-white inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
            >
              <LuSparkles className="h-3.5 w-3.5" />
              <span>{reducedMotion ? "Calm" : "Motion"}</span>
            </button>
          </div>
        </div>

        {/* 6 Tactile Duolingo Section Pills */}
        <nav
          aria-label="Kids Mode Sections"
          className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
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
                <Icon className="h-4 w-4" />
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
              <div className="lg:col-span-8">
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
                    className="duo-btn duo-white inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-black text-[#58cc02]"
                  >
                    <LuBookOpen className="h-4 w-4" />
                    <span>GUIDEBOOK</span>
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
                        {isCurrent && (
                          <div className="animate-bounce-gentle mb-2 rounded-xl border-2 border-[#e5e5e5] bg-white px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#58cc02] shadow-sm">
                            START
                          </div>
                        )}

                        {isUnlocked ? (
                          <Link
                            href={`/kids/engine?lesson=${lesson.id}`}
                            onClick={() => playPopSound(audioEnabled)}
                            className={`duo-btn relative flex h-24 w-24 items-center justify-center rounded-full ${
                              isCompleted
                                ? "duo-gold"
                                : isCurrent
                                ? "duo-green ring-8 ring-[#58cc02]/20"
                                : "duo-blue"
                            }`}
                          >
                            <AppIcon
                              name={lesson.challenge.characterEmoji}
                              className="h-10 w-10"
                            />
                            {isCompleted && (
                              <span className="absolute -bottom-2 inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-amber-500 shadow-xs">
                                <LuStar className="h-3 w-3 fill-amber-400" />
                                <LuStar className="h-3 w-3 fill-amber-400" />
                                <LuStar className="h-3 w-3 fill-amber-400" />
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
                            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#e5e5e5] text-[#afafaf] shadow-[0_6px_0_#cfcfcf]"
                          >
                            <LuLock className="h-8 w-8" />
                          </button>
                        )}

                        <div className="mt-3 text-center">
                          <p className="text-sm font-black text-[#3c3c3c]">
                            {lesson.title}
                          </p>
                          <div className="mt-1 flex items-center justify-center gap-1.5">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-600">
                              {lesson.concept}
                            </span>
                            {matchesInterest && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-black text-pink-700">
                                <LuStar className="h-2.5 w-2.5 fill-pink-600" />
                                <span>Favorite</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      playPopSound(audioEnabled);
                      setActiveSection("play");
                      say("Bonus Chest! Play a fun mini-game to earn extra XP!");
                    }}
                    className="duo-btn duo-purple mt-2 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-black"
                  >
                    <LuGift className="h-5 w-5" />
                    <span>Bonus Mini-Game Chest!</span>
                  </button>
                </div>
              </div>

              {/* Right Sidebar */}
              <div className="space-y-5 lg:col-span-4">
                {/* Pip Companion Card */}
                <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => say(pipMessage)}
                      className="animate-float-slow relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#ff9600] text-white shadow-[0_4px_0_#cc7800]"
                    >
                      <LuPawPrint className="h-8 w-8" />
                      {selectedHat !== "none" && (
                        <span className="absolute -top-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-amber-500 shadow-xs">
                          <ActiveHatIcon className="h-4 w-4" />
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

                {/* Daily Quests */}
                <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-[#3c3c3c]">
                      Daily Quests
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-black text-[#1cb0f6]">
                      <LuZap className="h-3.5 w-3.5" />
                      <span>ACTIVE</span>
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-black text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <LuZap className="h-3.5 w-3.5 text-amber-500" />
                          <span>Earn 100 XP</span>
                        </span>
                        <span>{progress.xp}/100</span>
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
                        <span className="inline-flex items-center gap-1">
                          <LuGamepad2 className="h-3.5 w-3.5 text-[#58cc02]" />
                          <span>Win 1 Coding Game</span>
                        </span>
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

                {/* Level Picker */}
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
                        className={`duo-btn flex flex-col items-center rounded-2xl py-2.5 text-center text-xs font-black ${
                          level === opt.id ? "duo-gold" : "duo-white"
                        }`}
                      >
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: opt.starCount }).map((_, i) => (
                            <LuStar key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                        <div className="mt-1">{opt.label}</div>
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
                          className={`duo-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black ${
                            selected ? "duo-blue" : "duo-white"
                          }`}
                        >
                          <AppIcon name={item.id} className="h-3.5 w-3.5" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PLAY GAMES */}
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
                  className="duo-btn duo-white inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black text-[#1cb0f6]"
                >
                  <LuPuzzle className="h-4 w-4" />
                  <span>Open Block Maze Studio</span>
                  <LuArrowRight className="h-3.5 w-3.5" />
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
                <h2 className="flex items-center gap-2 text-2xl font-black text-[#3c3c3c]">
                  <LuPalette className="h-6 w-6 text-emerald-600" />
                  <span>My Saved Block Creations</span>
                </h2>
                <Link
                  href="/kids/engine"
                  className="duo-btn duo-green rounded-2xl px-5 py-2.5 text-sm font-black"
                >
                  + Build New Creation
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {progress.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d7ffb8] text-[#46a302]">
                        <AppIcon name={proj.emoji} className="h-7 w-7" />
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
                <h2 className="flex items-center gap-2 text-2xl font-black text-[#3c3c3c]">
                  <LuGift className="h-6 w-6 text-violet-600" />
                  <span>Pip&apos;s Gem Shop</span>
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-sky-100 px-4 py-2 text-sm font-black text-[#1cb0f6]">
                  <LuGem className="h-4 w-4" />
                  <span>{progress.coins} Gems</span>
                </span>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {PIP_HATS.map((hat) => {
                  const Icon = hat.icon;
                  const active = selectedHat === hat.id;
                  const affordable = progress.coins >= hat.cost;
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
                      <Icon className="h-10 w-10" />
                      <span className="mt-3 text-base font-black">{hat.label}</span>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold opacity-80">
                        {hat.cost === 0 ? (
                          "Equipped Free"
                        ) : (
                          <>
                            <LuGem className="h-3.5 w-3.5" />
                            <span>{hat.cost} Gems</span>
                          </>
                        )}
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
                <h2 className="flex items-center gap-2 text-xl font-black text-[#3c3c3c]">
                  <LuAward className="h-6 w-6 text-amber-500" />
                  <span>Badges</span>
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {progress.badges.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-3 rounded-2xl border-2 border-[#ffc800]/50 bg-amber-50 p-3.5"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-200 text-amber-800">
                        <AppIcon name={b.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-black text-[#3c3c3c]">{b.name}</p>
                        <p className="text-[11px] font-bold text-amber-700">Unlocked</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-6">
                <h2 className="flex items-center gap-2 text-xl font-black text-[#3c3c3c]">
                  <LuFlame className="h-6 w-6 text-[#ff9600]" />
                  <span>Stats Overview</span>
                </h2>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-orange-50 p-4">
                    <p className="text-3xl font-black text-[#ff9600]">
                      {progress.streakDays}
                    </p>
                    <p className="mt-1 text-xs font-black text-orange-900">Streak</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 p-4">
                    <p className="text-3xl font-black text-[#ffc800]">
                      {progress.stars}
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
