"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BLOCK_DEFINITIONS, KIDS_LESSONS } from "@/lib/kidsCurriculum";
import { runBlockProgram } from "@/lib/blockEngine";
import { speakNarration, stopNarration } from "@/lib/narration";
import {
  playCorrectSound,
  playFanfareSound,
  playPopSound,
  playWrongSound,
} from "@/lib/sounds";
import {
  BlockType,
  KidsLesson,
  LearnerProgressState,
  SimulationStep,
} from "@/lib/types";

type EnginePhase = "learn" | "play" | "assess" | "reward";

const CYCLE_STEPS: { id: EnginePhase; label: string; emoji: string }[] = [
  { id: "learn", label: "1. Learn", emoji: "💡" },
  { id: "play", label: "2. Play & Code", emoji: "🧩" },
  { id: "assess", label: "3. Quick Quiz", emoji: "❓" },
  { id: "reward", label: "4. Reward & Unlock", emoji: "🎉" },
];

function VisualEngineInner() {
  const searchParams = useSearchParams();
  const requestedLessonId = searchParams.get("lesson");

  const [progress, setProgress] = useState<LearnerProgressState | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    requestedLessonId || KIDS_LESSONS[0].id
  );
  const [phase, setPhase] = useState<EnginePhase>("play");
  const [demoUnlockAll, setDemoUnlockAll] = useState(true);
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<BlockType[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [activeBlockIdx, setActiveBlockIdx] = useState<number>(-1);
  const [stagePos, setStagePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stageAction, setStageAction] = useState<string | null>(null);
  const [collectedGems, setCollectedGems] = useState<string[]>([]);
  const [magicBoxVal, setMagicBoxVal] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>("");
  const [challengePassed, setChallengePassed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Quiz & reward state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string>("");
  const [rewardResult, setRewardResult] = useState<{
    xp: number;
    coins: number;
    stars: number;
    badge?: { name: string; icon: string };
    duplicatePrevented?: boolean;
    unlockedLessonId?: string | null;
  } | null>(null);
  const [projectSavedToast, setProjectSavedToast] = useState(false);

  const timersRef = useRef<number[]>([]);

  const lesson: KidsLesson =
    KIDS_LESSONS.find((l) => l.id === selectedLessonId) ?? KIDS_LESSONS[0];

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  // Fetch initial progress & saved blocks
  useEffect(() => {
    fetch("/api/kids/progress")
      .then((r) => r.json())
      .then((data) => {
        if (data.progress) {
          setProgress(data.progress);
          const targetId =
            requestedLessonId &&
            data.progress.unlockedLessonIds.includes(requestedLessonId)
              ? requestedLessonId
              : KIDS_LESSONS[0].id;
          setSelectedLessonId(targetId);
          const saved = data.progress.savedPrograms[targetId]?.blocks ?? [];
          setBlocks(saved);
        }
      })
      .catch(() => {});

    return () => {
      clearTimers();
      stopNarration();
    };
  }, [requestedLessonId]);

  // Reset stage when lesson changes
  useEffect(() => {
    clearTimers();
    setIsRunning(false);
    setActiveBlockIdx(-1);
    setStagePos(lesson.challenge.start);
    setStageAction(null);
    setCollectedGems([]);
    setMagicBoxVal(null);
    setFeedback("");
    setChallengePassed(false);
    setShowHint(false);
    setSelectedOption(null);
    setQuizFeedback("");
    setRewardResult(null);
  }, [lesson]);

  const persistBlocks = (nextBlocks: BlockType[]) => {
    fetch("/api/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_program",
        lessonId: lesson.id,
        blocks: nextBlocks,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.progress) setProgress(d.progress);
      })
      .catch(() => {});
  };

  const addBlock = (type: BlockType) => {
    if (isRunning) return;
    if (blocks.length >= 10) {
      setFeedback("Your block rail is full! Remove a block or click Run.");
      return;
    }
    const next = [...blocks, type];
    setBlocks(next);
    persistBlocks(next);
    playPopSound(audioEnabled);
    speakNarration(BLOCK_DEFINITIONS[type].shortLabel, audioEnabled);
  };

  const removeBlockAt = (index: number) => {
    if (isRunning) return;
    const next = blocks.filter((_, i) => i !== index);
    setBlocks(next);
    persistBlocks(next);
  };

  const undoBlock = () => {
    if (isRunning || blocks.length === 0) return;
    const next = blocks.slice(0, -1);
    setBlocks(next);
    persistBlocks(next);
  };

  const resetStage = (clearAllBlocks = false) => {
    clearTimers();
    setIsRunning(false);
    setActiveBlockIdx(-1);
    setStagePos(lesson.challenge.start);
    setStageAction(null);
    setCollectedGems([]);
    setMagicBoxVal(null);
    setFeedback("");
    setChallengePassed(false);
    if (clearAllBlocks) {
      setBlocks([]);
      persistBlocks([]);
    }
  };

  const handleRun = () => {
    if (isRunning) return;
    if (blocks.length === 0) {
      const msg = "Tap or drag blocks onto the rail first, then press Run!";
      setFeedback(msg);
      speakNarration(msg, audioEnabled);
      return;
    }

    resetStage(false);
    setIsRunning(true);

    const result = runBlockProgram(lesson, blocks);
    const steps: SimulationStep[] = result.steps;

    steps.forEach((step, idx) => {
      const timer = window.setTimeout(() => {
        setStagePos({ x: step.x, y: step.y });
        setActiveBlockIdx(step.blockIndex);
        if (step.action) setStageAction(step.action);
        else setStageAction(null);
        if (step.variableValue) setMagicBoxVal(step.variableValue);
        if (step.collectedGem) {
          setCollectedGems((prev) =>
            prev.includes(step.collectedGem!) ? prev : [...prev, step.collectedGem!]
          );
        }

        if (idx === steps.length - 1) {
          setIsRunning(false);
          setActiveBlockIdx(-1);
          setFeedback(result.feedback);
          speakNarration(result.feedback, audioEnabled);
          if (result.passed) {
            playCorrectSound(audioEnabled);
            setChallengePassed(true);
          } else {
            playWrongSound(audioEnabled);
          }
        }
      }, idx * 480);
      timersRef.current.push(timer);
    });
  };

  const handleQuizChoice = async (optionId: string, isCorrect: boolean) => {
    setSelectedOption(optionId);
    if (!isCorrect) {
      playWrongSound(audioEnabled);
      const msg = "Oops, nice try! Think about the lesson and try the other answer!";
      setQuizFeedback(msg);
      speakNarration(msg, audioEnabled);
      return;
    }

    playFanfareSound(audioEnabled);
    setQuizFeedback(lesson.quiz.explanation);
    speakNarration(lesson.quiz.explanation, audioEnabled);

    // Submit to backend API for validation, reward allocation, and unlocking
    const res = await fetch("/api/kids/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: lesson.id,
        blocks,
        quizPassed: true,
      }),
    });
    const data = await res.json();
    if (data.progress) setProgress(data.progress);
    setRewardResult({
      xp: data.rewardsGranted?.xp ?? 0,
      coins: data.rewardsGranted?.coins ?? 0,
      stars: data.rewardsGranted?.stars ?? 3,
      badge: data.rewardsGranted?.badge,
      duplicatePrevented: Boolean(data.duplicateRewardPrevented),
      unlockedLessonId: data.unlockedLessonId ?? null,
    });
    window.setTimeout(() => setPhase("reward"), 900);
  };

  const handleSaveAsProject = async () => {
    if (blocks.length === 0) return;
    const res = await fetch("/api/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_project",
        title: `${lesson.title} Mix`,
        blocks,
        emoji: lesson.challenge.characterEmoji,
      }),
    });
    const data = await res.json();
    if (data.progress) setProgress(data.progress);
    setProjectSavedToast(true);
    window.setTimeout(() => setProjectSavedToast(false), 2500);
  };

  const selectLesson = (targetId: string) => {
    const unlocked = progress?.unlockedLessonIds ?? ["seq-1"];
    if (!demoUnlockAll && !unlocked.includes(targetId)) {
      const msg = "Complete the previous lesson first (or turn on Demo Unlock All)!";
      setLockNotice(msg);
      speakNarration(msg, audioEnabled);
      window.setTimeout(() => setLockNotice(null), 3000);
      return;
    }
    setLockNotice(null);
    setSelectedLessonId(targetId);
    setBlocks(progress?.savedPrograms[targetId]?.blocks ?? []);
    setPhase("play");
  };

  const unlockedIds = progress?.unlockedLessonIds ?? ["seq-1"];
  const completedMap = progress?.completedLessons ?? {};
  const gridCells = Array.from({
    length: lesson.challenge.gridSize * lesson.challenge.gridSize,
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-sky-50 to-amber-50/60 pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top Bar: Lesson Selector + Audio + Back */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-white bg-white p-4 shadow-md">
          <div className="flex items-center gap-3">
            <Link
              href="/kids"
              className="rounded-2xl bg-slate-100 px-3.5 py-2 text-xs font-black text-slate-700 hover:bg-slate-200"
            >
              ← Kids Home
            </Link>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-indigo-600">
                Visual Learning Engine • Ages 4–8
              </p>
              <h1 className="text-lg font-black text-slate-900 sm:text-xl">
                {lesson.challenge.characterEmoji} {lesson.title}{" "}
                <span className="ml-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold uppercase text-indigo-700">
                  {lesson.level}
                </span>
              </h1>
            </div>
          </div>

          {/* Lesson Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {KIDS_LESSONS.map((l) => {
              const unlocked = demoUnlockAll || unlockedIds.includes(l.id);
              const done = Boolean(completedMap[l.id]);
              const active = l.id === lesson.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => selectLesson(l.id)}
                  className={`duo-btn rounded-2xl px-3 py-1.5 text-xs font-black ${
                    active
                      ? "duo-purple"
                      : unlocked
                      ? "duo-white"
                      : "cursor-not-allowed border-2 border-slate-200 bg-slate-100 text-slate-400"
                  }`}
                >
                  {done ? "⭐ " : !unlocked ? "🔒 " : ""}
                  {l.order}. {l.concept}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setDemoUnlockAll((d) => !d)}
              className={`duo-btn rounded-2xl px-3 py-1.5 text-xs font-black ${
                demoUnlockAll ? "duo-gold" : "duo-white"
              }`}
              title="Toggle prerequisite locks for demoing"
            >
              {demoUnlockAll ? "🔓 Demo All Open" : "🔒 Locks On"}
            </button>
            <button
              type="button"
              onClick={() => setAudioEnabled((a) => !a)}
              className="duo-btn duo-blue ml-1 rounded-2xl px-3 py-1.5 text-xs font-black"
            >
              {audioEnabled ? "🔊" : "🔇"}
            </button>
          </div>
        </div>

        {lockNotice && (
          <div className="mt-3 rounded-2xl bg-[#ffdfe0] px-4 py-2.5 text-center text-xs font-black text-[#ea2b2b]">
            🔒 {lockNotice}
          </div>
        )}

        {/* Duolingo-style Thick Green Progress Bar + Stepper */}
        <div className="mt-5 rounded-3xl border-2 border-[#e5e5e5] bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#58cc02] transition-all duration-500"
                style={{
                  width:
                    phase === "learn"
                      ? "25%"
                      : phase === "play"
                      ? challengePassed
                        ? "70%"
                        : "50%"
                      : phase === "assess"
                      ? "85%"
                      : "100%",
                }}
              />
              <div className="absolute top-1 left-2 right-2 h-1 rounded-full bg-white/30" />
            </div>
            <span className="text-sm font-black text-[#ff4b4b]">❤️❤️❤️❤️❤️</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CYCLE_STEPS.map((step) => {
              const active = phase === step.id;
              const clickable =
                step.id === "learn" ||
                step.id === "play" ||
                (step.id === "assess" && (demoUnlockAll || challengePassed)) ||
                (step.id === "reward" && Boolean(rewardResult));
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && setPhase(step.id)}
                  className={`duo-btn flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-black ${
                    active
                      ? "duo-green"
                      : clickable
                      ? "duo-white"
                      : "border-2 border-slate-100 bg-slate-50 text-slate-400"
                  }`}
                >
                  <span className="text-base">{step.emoji}</span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* PHASE 1: LEARN */}
        {phase === "learn" && (
          <section className="mt-6 rounded-3xl border-4 border-white bg-white p-6 shadow-md sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-900">
                  BITE-SIZED LESSON • {lesson.concept.toUpperCase()}
                </span>
                <h2 className="mt-3 text-3xl font-black text-slate-900">
                  {lesson.title}
                </h2>
                <p className="mt-2 max-w-2xl text-base font-bold text-slate-600">
                  {lesson.conceptAnalogy}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakNarration(lesson.narrationIntro, true)}
                className="rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-sky-600"
              >
                🔊 Read Aloud
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {lesson.conceptSteps.map((cs, i) => (
                <div
                  key={cs.title}
                  className="rounded-3xl border-2 border-indigo-100 bg-indigo-50/60 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-black text-white">
                      Card {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakNarration(cs.narration, true)}
                      className="text-xs font-black text-indigo-700 hover:underline"
                    >
                      🔊 Hear Card
                    </button>
                  </div>
                  <h3 className="mt-3 text-xl font-black text-slate-900">
                    {cs.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-700">
                    {cs.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setPhase("play");
                  speakNarration(lesson.challenge.narration, audioEnabled);
                }}
                className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-7 py-3.5 text-base font-black text-white shadow-md transition hover:opacity-95"
              >
                Let&apos;s Play &amp; Code! 🧩 →
              </button>
            </div>
          </section>
        )}

        {/* PHASE 2: PLAY & VISUAL BLOCK CODING */}
        {phase === "play" && (
          <section className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Interactive Stage */}
            <div className="rounded-3xl border-4 border-white bg-white p-5 shadow-md lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    {lesson.challenge.title}
                  </h2>
                  <p className="text-xs font-bold text-slate-600">
                    {lesson.challenge.instruction}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakNarration(lesson.challenge.narration, true)}
                  className="shrink-0 rounded-xl bg-sky-100 px-3 py-1.5 text-xs font-black text-sky-900"
                >
                  🔊 Hear
                </button>
              </div>

              {/* Variable Magic Box Indicator (if lesson uses variables) */}
              {lesson.challenge.requireVariable && (
                <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2">
                  <span className="text-xs font-black text-emerald-900">
                    📦 Magic Box (myBox):
                  </span>
                  <span className="rounded-xl bg-white px-3 py-1 text-sm font-black text-emerald-800 shadow-xs">
                    {magicBoxVal ?? "Empty"}
                  </span>
                </div>
              )}

              {/* Grid Stage */}
              <div
                className={`mt-4 grid gap-2 rounded-3xl bg-gradient-to-br ${lesson.challenge.themeBg} p-4 shadow-inner`}
                style={{
                  gridTemplateColumns: `repeat(${lesson.challenge.gridSize}, minmax(0, 1fr))`,
                }}
              >
                {gridCells.map((_, idx) => {
                  const x = idx % lesson.challenge.gridSize;
                  const y = Math.floor(idx / lesson.challenge.gridSize);
                  const isChar = stagePos.x === x && stagePos.y === y;
                  const isGoal =
                    lesson.challenge.goal.x === x && lesson.challenge.goal.y === y;
                  const isObstacle = lesson.challenge.obstacles.some(
                    (o) => o.x === x && o.y === y
                  );
                  const gemKey = `${x},${y}`;
                  const hasGem =
                    lesson.challenge.gems.some((g) => g.x === x && g.y === y) &&
                    !collectedGems.includes(gemKey);

                  return (
                    <div
                      key={gemKey}
                      className={`relative flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl transition-all ${
                        isObstacle
                          ? "border-slate-300 bg-slate-300/80"
                          : isGoal
                          ? "border-amber-400 bg-amber-100/90"
                          : "border-white/80 bg-white/80"
                      }`}
                    >
                      {isObstacle && <span aria-label="Rock obstacle">🪨</span>}
                      {isGoal && !isChar && (
                        <span aria-label="Goal">{lesson.challenge.goalEmoji}</span>
                      )}
                      {hasGem && !isChar && <span aria-label="Gem">💎</span>}
                      {isChar && (
                        <span
                          className={`z-10 transition-transform ${
                            stageAction === "hop"
                              ? "-translate-y-2 scale-125"
                              : stageAction === "sparkle"
                              ? "scale-125"
                              : ""
                          }`}
                          aria-label="Character"
                        >
                          {lesson.challenge.characterEmoji}
                        </span>
                      )}
                      {isChar && stageAction === "sparkle" && (
                        <span className="absolute -top-1 -right-1 text-xl">✨</span>
                      )}
                      {isChar && stageAction === "cheer" && (
                        <span className="absolute -top-1 -right-1 text-xl">🎵</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Instant Feedback Banner */}
              {feedback && (
                <div
                  className={`mt-4 rounded-2xl border-2 p-3 text-sm font-black ${
                    challengePassed
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-amber-300 bg-amber-50 text-amber-900"
                  }`}
                >
                  {challengePassed ? "🌟 " : "🦊 "}
                  {feedback}
                </div>
              )}

              {challengePassed && (
                <button
                  type="button"
                  onClick={() => {
                    setPhase("assess");
                    speakNarration(lesson.quiz.narration, audioEnabled);
                  }}
                  className="mt-4 w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3.5 text-base font-black text-white shadow-md transition hover:opacity-95"
                >
                  Awesome! Take Quick Quiz to Earn Stars ⭐ →
                </button>
              )}
            </div>

            {/* Right: Block Palette + Program Rail */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              {/* Block Palette */}
              <div className="rounded-3xl border-4 border-white bg-white p-5 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-black text-slate-900">
                    🧱 1. Tap or Drag Blocks
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="rounded-xl bg-amber-100 px-3 py-1 text-xs font-black text-amber-900 hover:bg-amber-200"
                  >
                    💡 {showHint ? "Hide Hint" : "Need a Hint?"}
                  </button>
                </div>

                {showHint && (
                  <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-900">
                    Hint: {lesson.challenge.hint}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {lesson.challenge.allowedBlocks.map((bType) => {
                    const def = BLOCK_DEFINITIONS[bType];
                    return (
                      <button
                        key={bType}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", bType);
                        }}
                        onClick={() => addBlock(bType)}
                        className={`flex items-center gap-2 rounded-2xl border-b-4 px-4 py-3 text-sm font-black shadow-xs transition active:translate-y-0.5 ${def.color} ${def.borderColor}`}
                      >
                        <span className="text-xl">{def.icon}</span>
                        <span>{def.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Program Rail (Drop Zone) */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.getData("text/plain") as BlockType;
                  if (dropped && BLOCK_DEFINITIONS[dropped]) {
                    addBlock(dropped);
                  }
                }}
                className="flex-1 rounded-3xl border-4 border-dashed border-indigo-200 bg-white p-5 shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-black text-slate-900">
                    🚩 2. Your Block Program{" "}
                    <span className="text-xs font-bold text-slate-500">
                      ({blocks.length}/{lesson.challenge.maxBlocks} ideal blocks • auto-saved)
                    </span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={undoBlock}
                      disabled={isRunning || blocks.length === 0}
                      className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 hover:bg-slate-200 disabled:opacity-40"
                    >
                      ↩ Undo
                    </button>
                    <button
                      type="button"
                      onClick={() => resetStage(true)}
                      disabled={isRunning}
                      className="rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-black text-rose-800 hover:bg-rose-200 disabled:opacity-40"
                    >
                      🗑️ Clear
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAsProject}
                      disabled={blocks.length === 0}
                      className="rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-900 hover:bg-emerald-200 disabled:opacity-40"
                    >
                      💾 Save Project
                    </button>
                  </div>
                </div>

                {projectSavedToast && (
                  <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-800">
                    ✔ Saved to &ldquo;My Projects&rdquo; in Kids Mode!
                  </p>
                )}

                <div className="mt-4 flex min-h-28 flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-4">
                  {/* Fixed Start Flag Block */}
                  <div className="flex items-center gap-1.5 rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-3.5 py-2.5 text-sm font-black text-amber-950">
                    <span>🚩</span>
                    <span>Start</span>
                  </div>

                  {blocks.length === 0 && (
                    <span className="ml-2 text-sm font-bold text-slate-400">
                      Drop or tap blocks here to build your path...
                    </span>
                  )}

                  {blocks.map((bType, idx) => {
                    const def = BLOCK_DEFINITIONS[bType];
                    const runningThis = activeBlockIdx === idx;
                    return (
                      <button
                        key={`${bType}-${idx}`}
                        type="button"
                        onClick={() => removeBlockAt(idx)}
                        title="Click to remove block"
                        className={`flex items-center gap-1.5 rounded-2xl border-b-4 px-3.5 py-2.5 text-sm font-black transition ${
                          def.color
                        } ${def.borderColor} ${
                          runningThis ? "ring-4 ring-yellow-300 scale-110" : "hover:opacity-85"
                        }`}
                      >
                        <span>{def.icon}</span>
                        <span>{def.shortLabel}</span>
                        <span className="ml-1 text-[10px] opacity-60">✕</span>
                      </button>
                    );
                  })}
                </div>

                {/* Big Run / Restart Buttons */}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={isRunning}
                    className="flex-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 px-6 py-4 text-lg font-black text-white shadow-md transition hover:opacity-95 disabled:opacity-50"
                  >
                    {isRunning ? "Running... 🚀" : "▶ Run My Code!"}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetStage(false)}
                    className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-sm font-black text-slate-700 hover:bg-slate-50"
                  >
                    🔄 Restart Stage
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PHASE 3: ASSESS (Quick Visual Quiz) */}
        {phase === "assess" && (
          <section className="mx-auto mt-6 max-w-2xl rounded-3xl border-4 border-white bg-white p-8 text-center shadow-md">
            <span className="rounded-full bg-violet-100 px-3.5 py-1 text-xs font-black text-violet-800">
              QUICK CHECK • {lesson.concept.toUpperCase()}
            </span>
            <h2 className="mt-4 text-2xl font-black text-slate-900">
              {lesson.quiz.prompt}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {lesson.quiz.options.map((opt) => {
                const picked = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleQuizChoice(opt.id, opt.isCorrect)}
                    className={`flex flex-col items-center rounded-3xl border-4 p-6 transition ${
                      picked
                        ? opt.isCorrect
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-rose-400 bg-rose-50"
                        : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                  >
                    <span className="text-4xl">{opt.icon}</span>
                    <span className="mt-3 text-base font-black text-slate-900">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {quizFeedback && (
              <p className="mt-5 rounded-2xl bg-indigo-50 p-3.5 text-sm font-black text-indigo-900">
                🦊 {quizFeedback}
              </p>
            )}
          </section>
        )}

        {/* PHASE 4: REWARD & UNLOCK */}
        {phase === "reward" && rewardResult && (
          <section className="mx-auto mt-6 max-w-2xl rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-amber-50 to-white p-8 text-center shadow-lg">
            <div className="text-6xl">🎉⭐🎉</div>
            <h2 className="mt-3 text-3xl font-black text-slate-900">
              Lesson Complete!
            </h2>
            <p className="mt-1 text-sm font-bold text-slate-600">
              You mastered <strong>{lesson.concept}</strong> in {lesson.title}!
            </p>

            {rewardResult.duplicatePrevented ? (
              <div className="mt-5 rounded-2xl border-2 border-sky-200 bg-sky-50 p-4 text-sm font-bold text-sky-900">
                🛡️ Duplicate-Reward Protection Active: You already earned rewards for
                this lesson — great replay practice!
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-amber-100 p-4">
                  <p className="text-2xl font-black text-amber-900">
                    +{rewardResult.stars} ⭐
                  </p>
                  <p className="text-xs font-extrabold text-amber-800">Stars</p>
                </div>
                <div className="rounded-2xl bg-indigo-100 p-4">
                  <p className="text-2xl font-black text-indigo-900">
                    +{rewardResult.xp} XP
                  </p>
                  <p className="text-xs font-extrabold text-indigo-800">Experience</p>
                </div>
                <div className="rounded-2xl bg-yellow-100 p-4">
                  <p className="text-2xl font-black text-yellow-900">
                    +{rewardResult.coins} 🪙
                  </p>
                  <p className="text-xs font-extrabold text-yellow-800">Coins</p>
                </div>
              </div>
            )}

            {rewardResult.badge && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-900">
                <span className="text-2xl">{rewardResult.badge.icon}</span>
                <span>New Badge Unlocked: {rewardResult.badge.name}!</span>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {rewardResult.unlockedLessonId && (
                <button
                  type="button"
                  onClick={() => selectLesson(rewardResult.unlockedLessonId!)}
                  className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-black text-white shadow-md hover:opacity-95"
                >
                  🔓 Start Next Unlocked Lesson →
                </button>
              )}
              <Link
                href="/guardian"
                className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-800 hover:bg-slate-50"
              >
                👨‍👩‍👧 View in Guardian Report
              </Link>
              <Link
                href="/kids"
                className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 hover:bg-amber-300"
              >
                🦊 Back to Kids Mode
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function KidsEnginePage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-sm font-bold text-slate-500">
          Loading Visual Coding Engine...
        </div>
      }
    >
      <VisualEngineInner />
    </Suspense>
  );
}

