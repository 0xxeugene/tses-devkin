"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBox,
  LuCheck,
  LuCircleHelp,
  LuFlag,
  LuGem,
  LuHeart,
  LuLightbulb,
  LuLock,
  LuLockOpen,
  LuMountain,
  LuMusic,
  LuPlay,
  LuPuzzle,
  LuRotateCcw,
  LuSave,
  LuShieldCheck,
  LuSparkles,
  LuStar,
  LuTrash2,
  LuTrophy,
  LuUndo2,
  LuUsers,
  LuVolume2,
  LuVolumeX,
  LuX,
} from "react-icons/lu";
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
import { AppIcon } from "@/components/AppIcon";

type EnginePhase = "learn" | "play" | "assess" | "reward";

const CYCLE_STEPS = [
  { id: "learn" as const, label: "1. Learn", icon: LuLightbulb },
  { id: "play" as const, label: "2. Play & Code", icon: LuPuzzle },
  { id: "assess" as const, label: "3. Quick Quiz", icon: LuCircleHelp },
  { id: "reward" as const, label: "4. Reward & Unlock", icon: LuTrophy },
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

  useEffect(() => {
    fetch("/api/kids/progress")
      .then((r) => r.json())
      .then((data) => {
        if (data.progress) {
          setProgress(data.progress);
          const targetId =
            requestedLessonId &&
            (demoUnlockAll ||
              data.progress.unlockedLessonIds.includes(requestedLessonId))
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
  }, [requestedLessonId, demoUnlockAll]);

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
      const msg = "Complete the previous lesson first (or turn on Demo All Open)!";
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
    <div className="min-h-screen bg-[#f7f7f7] pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#e5e5e5] bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <Link
              href="/kids"
              className="duo-btn duo-white inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-black"
            >
              <LuArrowLeft className="h-3.5 w-3.5" />
              <span>Kids Home</span>
            </Link>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                <AppIcon name={lesson.challenge.characterEmoji} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-black uppercase tracking-wider text-indigo-600">
                  Visual Learning Engine • Ages 4–8
                </p>
                <h1 className="text-lg font-black text-slate-900 sm:text-xl">
                  {lesson.title}{" "}
                  <span className="ml-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold uppercase text-indigo-700">
                    {lesson.level}
                  </span>
                </h1>
              </div>
            </div>
          </div>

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
                  className={`duo-btn inline-flex items-center gap-1 rounded-2xl px-3 py-1.5 text-xs font-black ${
                    active
                      ? "duo-purple"
                      : unlocked
                      ? "duo-white"
                      : "cursor-not-allowed border-2 border-slate-200 bg-slate-100 text-slate-400"
                  }`}
                >
                  {done ? (
                    <LuStar className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  ) : !unlocked ? (
                    <LuLock className="h-3.5 w-3.5" />
                  ) : null}
                  <span>
                    {l.order}. {l.concept}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setDemoUnlockAll((d) => !d)}
              className={`duo-btn inline-flex items-center gap-1 rounded-2xl px-3 py-1.5 text-xs font-black ${
                demoUnlockAll ? "duo-gold" : "duo-white"
              }`}
            >
              {demoUnlockAll ? (
                <LuLockOpen className="h-3.5 w-3.5" />
              ) : (
                <LuLock className="h-3.5 w-3.5" />
              )}
              <span>{demoUnlockAll ? "Demo All Open" : "Locks On"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAudioEnabled((a) => !a)}
              aria-label="Toggle sound"
              className="duo-btn duo-blue ml-1 rounded-2xl p-2"
            >
              {audioEnabled ? (
                <LuVolume2 className="h-4 w-4" />
              ) : (
                <LuVolumeX className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {lockNotice && (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-[#ffdfe0] px-4 py-2.5 text-xs font-black text-[#ea2b2b]">
            <LuLock className="h-4 w-4" />
            <span>{lockNotice}</span>
          </div>
        )}

        {/* Duolingo Progress Bar + Stepper */}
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
            <span className="inline-flex items-center gap-0.5 text-[#ff4b4b]">
              {[0, 1, 2, 3, 4].map((i) => (
                <LuHeart key={i} className="h-4 w-4 fill-[#ff4b4b]" />
              ))}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CYCLE_STEPS.map((step) => {
              const Icon = step.icon;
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
                  <Icon className="h-4 w-4" />
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* PHASE 1: LEARN */}
        {phase === "learn" && (
          <section className="mt-6 rounded-3xl border-2 border-[#e5e5e5] bg-white p-6 shadow-xs sm:p-8">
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
                className="duo-btn duo-blue inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black"
              >
                <LuVolume2 className="h-4 w-4" />
                <span>Read Aloud</span>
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
                      className="inline-flex items-center gap-1 text-xs font-black text-indigo-700 hover:underline"
                    >
                      <LuVolume2 className="h-3.5 w-3.5" />
                      <span>Hear Card</span>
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
                className="duo-btn duo-green inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-base font-black"
              >
                <LuPuzzle className="h-5 w-5" />
                <span>Let&apos;s Play &amp; Code!</span>
                <LuArrowRight className="h-5 w-5" />
              </button>
            </div>
          </section>
        )}

        {/* PHASE 2: PLAY & VISUAL BLOCK CODING */}
        {phase === "play" && (
          <section className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Interactive Stage */}
            <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5 shadow-xs lg:col-span-5">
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
                  className="duo-btn duo-blue inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-black"
                >
                  <LuVolume2 className="h-3.5 w-3.5" />
                  <span>Hear</span>
                </button>
              </div>

              {lesson.challenge.requireVariable && (
                <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-900">
                    <LuBox className="h-4 w-4" />
                    <span>Magic Box (myBox):</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1 text-xs font-black text-emerald-800 shadow-xs">
                    {magicBoxVal ? (
                      <>
                        <LuStar className="h-4 w-4 fill-amber-400 text-amber-500" />
                        <span>Star</span>
                      </>
                    ) : (
                      "Empty"
                    )}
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
                      className={`relative flex aspect-square items-center justify-center rounded-2xl border-2 transition-all ${
                        isObstacle
                          ? "border-slate-300 bg-slate-300/80 text-slate-600"
                          : isGoal
                          ? "border-amber-400 bg-amber-100/90 text-amber-600"
                          : "border-white/80 bg-white/80 text-slate-700"
                      }`}
                    >
                      {isObstacle && <LuMountain className="h-8 w-8" />}
                      {isGoal && !isChar && (
                        <AppIcon name={lesson.challenge.goalEmoji} className="h-8 w-8" />
                      )}
                      {hasGem && !isChar && (
                        <LuGem className="h-7 w-7 text-sky-500" />
                      )}
                      {isChar && (
                        <span
                          className={`z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md transition-transform ${
                            stageAction === "hop"
                              ? "-translate-y-2 scale-115"
                              : stageAction === "sparkle"
                              ? "scale-115"
                              : ""
                          }`}
                        >
                          <AppIcon
                            name={lesson.challenge.characterEmoji}
                            className="h-7 w-7"
                          />
                        </span>
                      )}
                      {isChar && stageAction === "sparkle" && (
                        <LuSparkles className="absolute -top-1 -right-1 h-5 w-5 text-amber-500" />
                      )}
                      {isChar && stageAction === "cheer" && (
                        <LuMusic className="absolute -top-1 -right-1 h-5 w-5 text-violet-600" />
                      )}
                    </div>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`mt-4 rounded-2xl px-4 py-3 text-sm font-black ${
                    challengePassed
                      ? "bg-[#d7ffb8] text-[#46a302]"
                      : "bg-amber-50 text-amber-900 border-2 border-amber-200"
                  }`}
                >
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
                  className="duo-btn duo-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-black"
                >
                  <LuStar className="h-5 w-5 fill-current" />
                  <span>Take Quick Quiz to Earn Stars</span>
                  <LuArrowRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Right: Block Palette + Program Rail */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              <div className="rounded-3xl border-2 border-[#e5e5e5] bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-black text-slate-900">
                    <LuPuzzle className="h-5 w-5 text-indigo-600" />
                    <span>1. Tap or Drag Blocks</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="duo-btn duo-gold inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-black"
                  >
                    <LuLightbulb className="h-3.5 w-3.5" />
                    <span>{showHint ? "Hide Hint" : "Need a Hint?"}</span>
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
                        <AppIcon name={def.icon} className="h-5 w-5" />
                        <span>{def.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Program Rail */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.getData("text/plain") as BlockType;
                  if (dropped && BLOCK_DEFINITIONS[dropped]) {
                    addBlock(dropped);
                  }
                }}
                className="flex-1 rounded-3xl border-4 border-dashed border-indigo-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-black text-slate-900">
                    <LuFlag className="h-5 w-5 text-amber-500" />
                    <span>2. Your Block Program</span>
                    <span className="text-xs font-bold text-slate-500">
                      ({blocks.length}/{lesson.challenge.maxBlocks} ideal • auto-saved)
                    </span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={undoBlock}
                      disabled={isRunning || blocks.length === 0}
                      className="duo-btn duo-white inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-black disabled:opacity-40"
                    >
                      <LuUndo2 className="h-3.5 w-3.5" />
                      <span>Undo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => resetStage(true)}
                      disabled={isRunning}
                      className="duo-btn duo-red inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-black disabled:opacity-40"
                    >
                      <LuTrash2 className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAsProject}
                      disabled={blocks.length === 0}
                      className="duo-btn duo-blue inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-black disabled:opacity-40"
                    >
                      <LuSave className="h-3.5 w-3.5" />
                      <span>Save Project</span>
                    </button>
                  </div>
                </div>

                {projectSavedToast && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-800">
                    <LuCheck className="h-3.5 w-3.5" />
                    <span>Saved to &ldquo;My Projects&rdquo; in Kids Mode!</span>
                  </p>
                )}

                <div className="mt-4 flex min-h-28 flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center gap-1.5 rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-3.5 py-2.5 text-sm font-black text-amber-950">
                    <LuFlag className="h-4 w-4" />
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
                          runningThis
                            ? "scale-110 ring-4 ring-yellow-300"
                            : "hover:opacity-85"
                        }`}
                      >
                        <AppIcon name={def.icon} className="h-4 w-4" />
                        <span>{def.shortLabel}</span>
                        <LuX className="ml-0.5 h-3.5 w-3.5 opacity-60" />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={isRunning}
                    className="duo-btn duo-green flex flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-4 text-lg font-black disabled:opacity-50"
                  >
                    <LuPlay className="h-5 w-5 fill-current" />
                    <span>{isRunning ? "Running..." : "Run My Code!"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => resetStage(false)}
                    className="duo-btn duo-white inline-flex items-center gap-1.5 rounded-2xl px-5 py-4 text-sm font-black"
                  >
                    <LuRotateCcw className="h-4 w-4" />
                    <span>Restart Stage</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PHASE 3: ASSESS */}
        {phase === "assess" && (
          <section className="mx-auto mt-6 max-w-2xl rounded-3xl border-2 border-[#e5e5e5] bg-white p-8 text-center shadow-xs">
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
                    className={`duo-btn flex flex-col items-center rounded-3xl p-6 ${
                      picked
                        ? opt.isCorrect
                          ? "duo-green"
                          : "duo-red"
                        : "duo-white"
                    }`}
                  >
                    <LuCircleHelp className="h-8 w-8 opacity-80" />
                    <span className="mt-3 text-base font-black">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {quizFeedback && (
              <p className="mt-5 rounded-2xl bg-indigo-50 p-3.5 text-sm font-black text-indigo-900">
                {quizFeedback}
              </p>
            )}
          </section>
        )}

        {/* PHASE 4: REWARD & UNLOCK */}
        {phase === "reward" && rewardResult && (
          <section className="mx-auto mt-6 max-w-2xl rounded-3xl border-2 border-[#ffc800] bg-gradient-to-b from-amber-50 to-white p-8 text-center shadow-lg">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#ffc800] text-amber-950">
              <LuTrophy className="h-9 w-9" />
            </div>
            <h2 className="mt-3 text-3xl font-black text-slate-900">
              Lesson Complete!
            </h2>
            <p className="mt-1 text-sm font-bold text-slate-600">
              You mastered <strong>{lesson.concept}</strong> in {lesson.title}!
            </p>

            {rewardResult.duplicatePrevented ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50 p-4 text-sm font-bold text-sky-900">
                <LuShieldCheck className="h-5 w-5 shrink-0 text-sky-600" />
                <span>
                  Duplicate-Reward Protection Active: Already earned rewards for
                  this lesson — great practice!
                </span>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-amber-100 p-4">
                  <p className="inline-flex items-center gap-1 text-2xl font-black text-amber-900">
                    +{rewardResult.stars}
                    <LuStar className="h-5 w-5 fill-amber-500 text-amber-500" />
                  </p>
                  <p className="text-xs font-extrabold text-amber-800">Stars</p>
                </div>
                <div className="rounded-2xl bg-indigo-100 p-4">
                  <p className="text-2xl font-black text-indigo-900">
                    +{rewardResult.xp} XP
                  </p>
                  <p className="text-xs font-extrabold text-indigo-800">Experience</p>
                </div>
                <div className="rounded-2xl bg-sky-100 p-4">
                  <p className="inline-flex items-center gap-1 text-2xl font-black text-sky-900">
                    +{rewardResult.coins}
                    <LuGem className="h-5 w-5 text-sky-600" />
                  </p>
                  <p className="text-xs font-extrabold text-sky-800">Gems</p>
                </div>
              </div>
            )}

            {rewardResult.badge && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-900">
                <AppIcon name={rewardResult.badge.icon} className="h-5 w-5 text-emerald-700" />
                <span>New Badge Unlocked: {rewardResult.badge.name}!</span>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {rewardResult.unlockedLessonId && (
                <button
                  type="button"
                  onClick={() => selectLesson(rewardResult.unlockedLessonId!)}
                  className="duo-btn duo-green inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-black"
                >
                  <LuLockOpen className="h-4 w-4" />
                  <span>Start Next Unlocked Lesson</span>
                  <LuArrowRight className="h-4 w-4" />
                </button>
              )}
              <Link
                href="/guardian"
                className="duo-btn duo-white inline-flex items-center gap-1.5 rounded-2xl px-5 py-3 text-sm font-black"
              >
                <LuUsers className="h-4 w-4" />
                <span>Guardian Report</span>
              </Link>
              <Link
                href="/kids"
                className="duo-btn duo-gold rounded-2xl px-5 py-3 text-sm font-black"
              >
                Back to Kids Mode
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
