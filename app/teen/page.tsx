"use client";

import { useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBookOpen,
  LuBookmark,
  LuCheck,
  LuCode,
  LuCpu,
  LuFlame,
  LuGamepad2,
  LuGlobe,
  LuHeart,
  LuLightbulb,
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
import { FEED_ITEMS, FeedItem, InterestId } from "@/lib/teenLabs";
import { playCorrectSound, playPopSound, playWrongSound } from "@/lib/sounds";

interface InterestOption {
  id: InterestId;
  label: string;
  stack: string;
  softActive: string;
  softIcon: string;
  softCheck: string;
  icon: typeof LuGlobe;
}

const INTERESTS: InterestOption[] = [
  {
    id: "game",
    label: "Game Development",
    stack: "JS • TS • Canvas",
    softActive: "border-violet-300 bg-violet-50/90 text-violet-950 shadow-sm",
    softIcon: "bg-violet-200/70 text-violet-700",
    softCheck: "bg-violet-500 text-white",
    icon: LuGamepad2,
  },
  {
    id: "web",
    label: "Website Development",
    stack: "HTML • CSS • JS",
    softActive: "border-sky-300 bg-sky-50/90 text-sky-950 shadow-sm",
    softIcon: "bg-sky-200/70 text-sky-700",
    softCheck: "bg-sky-500 text-white",
    icon: LuGlobe,
  },
  {
    id: "ai",
    label: "Artificial Intelligence",
    stack: "Python • ML",
    softActive: "border-emerald-300 bg-emerald-50/90 text-emerald-950 shadow-sm",
    softIcon: "bg-emerald-200/70 text-emerald-700",
    softCheck: "bg-emerald-500 text-white",
    icon: LuCpu,
  },
  {
    id: "app",
    label: "App Development",
    stack: "TypeScript • React",
    softActive: "border-amber-300 bg-amber-50/90 text-amber-950 shadow-sm",
    softIcon: "bg-amber-200/70 text-amber-700",
    softCheck: "bg-amber-500 text-white",
    icon: LuSmartphone,
  },
  {
    id: "creative",
    label: "Creative UI & Motion",
    stack: "CSS • SVG • JS",
    softActive: "border-rose-300 bg-rose-50/90 text-rose-950 shadow-sm",
    softIcon: "bg-rose-200/70 text-rose-700",
    softCheck: "bg-rose-500 text-white",
    icon: LuPalette,
  },
  {
    id: "robotics",
    label: "Smart Logic & Bots",
    stack: "Python • Logic",
    softActive: "border-indigo-300 bg-indigo-50/90 text-indigo-950 shadow-sm",
    softIcon: "bg-indigo-200/70 text-indigo-700",
    softCheck: "bg-indigo-500 text-white",
    icon: LuRocket,
  },
];

export default function TeenGuidedDashboardPage() {
  const [selectedInterests, setSelectedInterests] = useState<InterestId[]>([
    "game",
    "web",
    "ai",
  ]);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"for_you" | "saved" | InterestId>("for_you");

  const [likedIds, setLikedIds] = useState<string[]>(["game-space-dodge"]);
  const [savedIds, setSavedIds] = useState<string[]>(["web-hero-card"]);

  // Active lab & subtopic state
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [subtopicIdx, setSubtopicIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showBridge, setShowBridge] = useState(false);

  const [codeBySubtopic, setCodeBySubtopic] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const item of FEED_ITEMS) {
      for (const sub of item.subtopics) {
        map[sub.id] = sub.starterCode;
      }
    }
    return map;
  });

  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    "Read the quick concept above, tweak the code, and click 'Run & Check'!",
  ]);
  const [completedSubtopics, setCompletedSubtopics] = useState<string[]>([]);
  const [xp, setXp] = useState(640);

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
    setSubtopicIdx(0);
    setShowHint(false);
    setConsoleOutput([
      `Started ${item.title} — Subtopic 1: ${item.subtopics[0].title}. Try it in the sandbox!`,
    ]);
  };

  const openItem = FEED_ITEMS.find((i) => i.id === openItemId) ?? null;
  const activeSubtopic = openItem
    ? openItem.subtopics[subtopicIdx] ?? openItem.subtopics[0]
    : null;

  const personalizedFeed = FEED_ITEMS.filter((item) => {
    if (activeFilter === "saved") return savedIds.includes(item.id);
    if (activeFilter === "for_you") return selectedInterests.includes(item.interest);
    return item.interest === activeFilter;
  });

  const handleRunCode = () => {
    if (!activeSubtopic) return;
    const code = codeBySubtopic[activeSubtopic.id] ?? activeSubtopic.starterCode;
    const result = activeSubtopic.check(code);
    setConsoleOutput(result.output);
    if (result.passed) {
      playCorrectSound(true);
      if (!completedSubtopics.includes(activeSubtopic.id)) {
        setCompletedSubtopics((prev) => [...prev, activeSubtopic.id]);
        setXp((prev) => prev + 40);
      }
    } else {
      playWrongSound(true);
    }
  };

  // Minimal, bright, whitespace-rich onboarding screen
  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-white text-slate-900">
        <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-4xl flex-col items-center justify-center px-6 py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-slate-500">
            <LuSparkles className="h-3.5 w-3.5 text-[#58cc02]" />
            <span>GUIDED STUDIO • AGES 9–15</span>
          </span>

          <h1 className="mt-6 text-center text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            What do you want to create?
          </h1>
          <p className="mt-3 max-w-md text-center text-sm font-semibold text-slate-400 sm:text-base">
            Tap the worlds that excite you. Your studio feed will shape itself around your picks.
          </p>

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
              <span>{selectedInterests.length} selected</span>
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

        {/* PERSONALIZED "FOR YOU" FEED */}
        {!openItem && (
          <section className="mt-6 space-y-5">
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

            {personalizedFeed.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-10 text-center">
                <p className="text-sm font-bold text-slate-400">
                  No saved labs yet — tap the bookmark icon on any card to save it!
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {personalizedFeed.map((item) => {
                  const interestObj = INTERESTS.find((i) => i.id === item.interest)!;
                  const InterestIcon = interestObj.icon;
                  const liked = likedIds.includes(item.id);
                  const saved = savedIds.includes(item.id);
                  const doneCount = item.subtopics.filter((s) =>
                    completedSubtopics.includes(s.id)
                  ).length;

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-md transition hover:-translate-y-1 hover:border-slate-700"
                    >
                      <div
                        className={`relative bg-gradient-to-br ${item.gradient} p-5 text-white`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-[11px] font-extrabold backdrop-blur-xs">
                            <InterestIcon className="h-3.5 w-3.5" />
                            <span>{item.subtopics.length} Subtopics</span>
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
                          {doneCount > 0 && (
                            <span className="rounded-md bg-emerald-400/25 px-2 py-0.5 text-[10px] font-bold text-emerald-100">
                              {doneCount}/{item.subtopics.length} Done
                            </span>
                          )}
                        </div>
                      </div>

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
                          <LuPlay className="h-3.5 w-3.5 fill-current" />
                          <span>Start Learning</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TEACH -> TRY IT OUT IN SANDBOX (WITH SUBTOPICS) */}
        {openItem && activeSubtopic && (
          <section className="mt-6 space-y-5">
            {/* Top Controls + Subtopic Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setOpenItemId(null)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <LuArrowLeft className="h-4 w-4" />
                <span>Back to Feed</span>
              </button>

              <button
                type="button"
                onClick={() => setShowBridge((b) => !b)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-cyan-300 hover:bg-slate-800"
              >
                <LuPuzzle className="h-3.5 w-3.5" />
                <span>{showBridge ? "Hide" : "Show"} Blocks → Code Bridge</span>
              </button>
            </div>

            {/* Subtopics Rail */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Subtopics • Step-by-Step
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  {
                    openItem.subtopics.filter((s) =>
                      completedSubtopics.includes(s.id)
                    ).length
                  }
                  /{openItem.subtopics.length} completed
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {openItem.subtopics.map((sub, idx) => {
                  const active = idx === subtopicIdx;
                  const done = completedSubtopics.includes(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setSubtopicIdx(idx);
                        setShowHint(false);
                        setConsoleOutput([
                          `Loaded ${sub.title}. Read the concept and try it in the sandbox!`,
                        ]);
                      }}
                      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-extrabold transition ${
                        active
                          ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                          : done
                          ? "border-slate-700 bg-slate-800/90 text-emerald-400 hover:border-slate-600"
                          : "border-slate-800 bg-slate-950/70 text-slate-400 hover:text-white"
                      }`}
                    >
                      {done && <LuCheck className="h-3.5 w-3.5" />}
                      <span>{sub.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Blocks-to-Code Bridge */}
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

            {/* TEACH CARD: Mini-Lesson + Try It Prompt */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-3xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-extrabold text-cyan-300">
                    <LuBookOpen className="h-3.5 w-3.5" />
                    <span>LEARN • {activeSubtopic.conceptTag}</span>
                  </span>
                  <h2 className="mt-2.5 text-xl font-black text-white">
                    {activeSubtopic.lessonTitle}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {activeSubtopic.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                >
                  <LuLightbulb className="h-3.5 w-3.5" />
                  <span>{showHint ? "Hide Hint" : "Need a Hint?"}</span>
                </button>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Key Syntax
                  </p>
                  <code className="mt-1 block font-mono text-xs text-emerald-300">
                    {activeSubtopic.keySyntax}
                  </code>
                </div>
                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/25 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Try It in the Sandbox
                  </p>
                  <p className="mt-1 text-xs font-semibold text-emerald-100">
                    {activeSubtopic.tryItPrompt}
                  </p>
                </div>
              </div>

              {showHint && (
                <p className="mt-3 rounded-xl bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-200">
                  Hint: {activeSubtopic.hint}
                </p>
              )}
            </div>

            {/* SANDBOX EDITOR + LIVE PREVIEW / GAME */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900 p-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-block rounded-full bg-gradient-to-r ${openItem.gradient} px-3 py-0.5 text-[11px] font-extrabold text-white`}
                  >
                    {openItem.language.toUpperCase()} SANDBOX • {activeSubtopic.title}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCodeBySubtopic((prev) => ({
                        ...prev,
                        [activeSubtopic.id]: activeSubtopic.starterCode,
                      }))
                    }
                    className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
                  >
                    Reset Code
                  </button>
                </div>

                <textarea
                  value={codeBySubtopic[activeSubtopic.id] ?? activeSubtopic.starterCode}
                  onChange={(e) =>
                    setCodeBySubtopic((prev) => ({
                      ...prev,
                      [activeSubtopic.id]: e.target.value,
                    }))
                  }
                  spellCheck={false}
                  rows={10}
                  className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 font-mono text-sm leading-relaxed text-emerald-300 focus:border-emerald-400 focus:outline-none"
                />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleRunCode}
                    className={`inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r ${openItem.gradient} px-6 py-3 text-sm font-black text-white shadow-md transition hover:opacity-95`}
                  >
                    <LuPlay className="h-4 w-4 fill-current" />
                    <span>Run &amp; Check Subtopic</span>
                  </button>

                  {subtopicIdx < openItem.subtopics.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = subtopicIdx + 1;
                        setSubtopicIdx(nextIdx);
                        setShowHint(false);
                        setConsoleOutput([
                          `Loaded ${openItem.subtopics[nextIdx].title}. Try it in the sandbox!`,
                        ]);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-xs font-extrabold text-white hover:bg-slate-700"
                    >
                      <span>Next Subtopic</span>
                      <LuArrowRight className="h-4 w-4" />
                    </button>
                  )}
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
                        (
                          codeBySubtopic[activeSubtopic.id] ??
                          activeSubtopic.starterCode
                        ).match(/coins\s*=\s*\[\s*(\d+)/)?.[1]
                      ) || 15
                    }
                  />
                )}

                {openItem.language === "html" && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-slate-700 bg-white">
                    <iframe
                      title="Web Dev Live Preview"
                      srcDoc={
                        codeBySubtopic[activeSubtopic.id] ??
                        activeSubtopic.starterCode
                      }
                      sandbox="allow-scripts"
                      className="h-52 w-full border-0"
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
