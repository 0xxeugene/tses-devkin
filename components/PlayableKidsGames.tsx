"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuApple,
  LuArrowLeft,
  LuArrowRight,
  LuArrowUp,
  LuBox,
  LuBug,
  LuClock,
  LuFlame,
  LuGem,
  LuHeart,
  LuPlay,
  LuPuzzle,
  LuRepeat,
  LuRocket,
  LuSparkles,
  LuStar,
  LuTrophy,
  LuX,
  LuZap,
} from "react-icons/lu";
import {
  playCorrectSound,
  playFanfareSound,
  playPopSound,
  playWrongSound,
} from "@/lib/sounds";

type GameId = "menu" | "bug_squish" | "sequence_express" | "box_catcher";

interface Props {
  audioEnabled: boolean;
  onEarnXp?: (xp: number, coins: number) => void;
}

function HeartsRow({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-[#ff4b4b]">
      {Array.from({ length: Math.max(0, count) }).map((_, i) => (
        <LuHeart key={i} className="h-4 w-4 fill-[#ff4b4b]" />
      ))}
    </span>
  );
}

/* ---------------- GAME 1: BUG SQUISH (IF CONDITIONS) ---------------- */
type BugTile = "bug" | "star" | "gem" | null;

function BugSquishGame({
  audioEnabled,
  onExit,
  onWin,
}: {
  audioEnabled: boolean;
  onExit: () => void;
  onWin: (score: number) => void;
}) {
  const TARGET_SCORE = 8;
  const [tiles, setTiles] = useState<BugTile[]>(Array(9).fill(null));
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [banner, setBanner] = useState<{ type: "good" | "bad"; text: string } | null>(null);

  useEffect(() => {
    if (status !== "playing") return;
    const spawn = window.setInterval(() => {
      const next = Array(9).fill(null) as BugTile[];
      const picks = new Set<number>();
      while (picks.size < 3) picks.add(Math.floor(Math.random() * 9));
      const arr = Array.from(picks);
      next[arr[0]] = "bug";
      next[arr[1]] = Math.random() > 0.35 ? "bug" : "star";
      next[arr[2]] = Math.random() > 0.5 ? "star" : "gem";
      setTiles(next);
    }, 1050);

    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus("lost");
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(spawn);
      window.clearInterval(countdown);
    };
  }, [status]);

  const handleTap = (idx: number) => {
    if (status !== "playing") return;
    const item = tiles[idx];
    if (!item) return;

    setTiles((prev) => prev.map((v, i) => (i === idx ? null : v)));

    if (item === "bug") {
      playCorrectSound(audioEnabled);
      const nextScore = score + 1;
      setScore(nextScore);
      setCombo((c) => c + 1);
      setBanner({ type: "good", text: "Squished a bug! IF Bug → TAP" });
      if (nextScore >= TARGET_SCORE) {
        playFanfareSound(audioEnabled);
        setStatus("won");
        onWin(nextScore * 10);
      }
    } else {
      playWrongSound(audioEnabled);
      setCombo(0);
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setBanner({
        type: "bad",
        text: `Oops! Don't squish the ${item} — only tap Bugs!`,
      });
      if (nextHearts <= 0) {
        setStatus("lost");
      }
    }
  };

  const pct = Math.min(100, Math.round((score / TARGET_SCORE) * 100));

  return (
    <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-lg">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="text-slate-400 hover:text-slate-700"
          aria-label="Exit game"
        >
          <LuX className="h-6 w-6" />
        </button>
        <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
          <div className="absolute top-1 left-2 right-2 h-1 rounded-full bg-white/30" />
        </div>
        <HeartsRow count={hearts} />
        <span className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-900">
          <LuClock className="h-3.5 w-3.5" />
          <span>{timeLeft}s</span>
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl border-2 border-sky-200 bg-sky-50 px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-black text-sky-950">
          <span>RULE:</span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-300 px-2 py-0.5">
            IF <LuBug className="h-4 w-4" /> Bug
          </span>
          <LuArrowRight className="h-4 w-4" />
          <span className="text-[#58cc02]">TAP IT!</span>
        </div>
        {combo >= 2 && (
          <span className="animate-pop-in inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-black text-white">
            <LuFlame className="h-3.5 w-3.5" />
            <span>{combo}× Combo</span>
          </span>
        )}
      </div>

      {status === "playing" ? (
        <div className="mt-5 grid grid-cols-3 gap-3">
          {tiles.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleTap(i)}
              className={`duo-btn flex aspect-square items-center justify-center rounded-3xl ${
                item === "bug"
                  ? "duo-green"
                  : item
                  ? "duo-white"
                  : "border-2 border-dashed border-slate-200 bg-slate-50"
              }`}
            >
              {item === "bug" && <LuBug className="h-12 w-12 text-white" />}
              {item === "star" && (
                <LuStar className="h-12 w-12 fill-amber-400 text-amber-500" />
              )}
              {item === "gem" && <LuGem className="h-12 w-12 text-sky-500" />}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl bg-slate-50 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600">
            <LuTrophy className="h-9 w-9" />
          </div>
          <h3 className="mt-3 text-2xl font-black text-slate-900">
            {status === "won" ? "Bug-Free Victory!" : "Almost Got 'Em!"}
          </h3>
          <p className="mt-1 text-sm font-bold text-slate-600">
            You squished {score}/{TARGET_SCORE} bugs!{" "}
            {status === "won"
              ? "+40 XP & +15 Gems earned!"
              : "Try again to beat the timer!"}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setHearts(3);
                setCombo(0);
                setTimeLeft(25);
                setStatus("playing");
                setBanner(null);
              }}
              className="duo-btn duo-green inline-flex items-center gap-1.5 rounded-2xl px-6 py-3 text-sm font-black"
            >
              <LuRepeat className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="duo-btn duo-white rounded-2xl px-6 py-3 text-sm font-black"
            >
              All Games
            </button>
          </div>
        </div>
      )}

      {banner && status === "playing" && (
        <div
          className={`animate-slide-up mt-4 rounded-2xl px-4 py-2.5 text-center text-sm font-black ${
            banner.type === "good"
              ? "bg-[#d7ffb8] text-[#46a302]"
              : "bg-[#ffdfe0] text-[#ea2b2b]"
          }`}
        >
          {banner.text}
        </div>
      )}
    </div>
  );
}

/* ---------------- GAME 2: SEQUENCE EXPRESS (ORDERING MEMORY) ---------------- */
const SEQ_BLOCKS = [
  { id: "right", icon: LuArrowRight, label: "Right", cls: "duo-blue" },
  { id: "up", icon: LuArrowUp, label: "Up", cls: "duo-green" },
  { id: "hop", icon: LuZap, label: "Hop", cls: "duo-purple" },
  { id: "sparkle", icon: LuSparkles, label: "Sparkle", cls: "duo-gold" },
];

function SequenceExpressGame({
  audioEnabled,
  onExit,
  onWin,
}: {
  audioEnabled: boolean;
  onExit: () => void;
  onWin: (score: number) => void;
}) {
  const TOTAL_ROUNDS = 4;
  const [round, setRound] = useState(1);
  const [pattern, setPattern] = useState<string[]>(["right", "up"]);
  const [showingIdx, setShowingIdx] = useState<number>(-1);
  const [isShowing, setIsShowing] = useState(true);
  const [playerInput, setPlayerInput] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [feedback, setFeedback] = useState<{ type: "good" | "bad"; text: string } | null>(null);

  const playPattern = (seq: string[]) => {
    setIsShowing(true);
    setPlayerInput([]);
    seq.forEach((_, idx) => {
      window.setTimeout(() => {
        setShowingIdx(idx);
        playPopSound(audioEnabled);
      }, idx * 650 + 300);
    });
    window.setTimeout(() => {
      setShowingIdx(-1);
      setIsShowing(false);
    }, seq.length * 650 + 500);
  };

  useEffect(() => {
    playPattern(pattern);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const handlePick = (id: string) => {
    if (isShowing || status !== "playing") return;
    const stepIdx = playerInput.length;
    const expected = pattern[stepIdx];

    if (id === expected) {
      playCorrectSound(audioEnabled);
      const nextInput = [...playerInput, id];
      setPlayerInput(nextInput);
      setFeedback({ type: "good", text: "Nice step! Keep going!" });

      if (nextInput.length === pattern.length) {
        if (round >= TOTAL_ROUNDS) {
          playFanfareSound(audioEnabled);
          setStatus("won");
          onWin(50);
        } else {
          setFeedback({ type: "good", text: "Round cleared! Watch the next sequence!" });
          const nextBlock = SEQ_BLOCKS[Math.floor(Math.random() * SEQ_BLOCKS.length)].id;
          const nextPattern = [...pattern, nextBlock];
          window.setTimeout(() => {
            setPattern(nextPattern);
            setRound((r) => r + 1);
          }, 800);
        }
      }
    } else {
      playWrongSound(audioEnabled);
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setFeedback({ type: "bad", text: "Oops! Watch Pip's sequence again!" });
      if (nextHearts <= 0) {
        setStatus("lost");
      } else {
        window.setTimeout(() => playPattern(pattern), 700);
      }
    }
  };

  const pct = Math.round(((round - (status === "won" ? 0 : 1)) / TOTAL_ROUNDS) * 100);

  return (
    <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-lg">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="text-slate-400 hover:text-slate-700"
          aria-label="Exit game"
        >
          <LuX className="h-6 w-6" />
        </button>
        <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
            style={{ width: `${status === "won" ? 100 : pct}%` }}
          />
          <div className="absolute top-1 left-2 right-2 h-1 rounded-full bg-white/30" />
        </div>
        <HeartsRow count={hearts} />
      </div>

      <div className="mt-4 text-center">
        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-black text-purple-800">
          ROUND {round} OF {TOTAL_ROUNDS} • SEQUENCING
        </span>
        <h3 className="mt-2 text-xl font-black text-slate-900">
          {isShowing ? "Watch Pip's Order!" : "Your Turn! Tap in Order!"}
        </h3>
      </div>

      {status === "playing" ? (
        <>
          <div className="mt-4 flex min-h-20 flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-50 p-4">
            {pattern.map((bId, i) => {
              const block = SEQ_BLOCKS.find((b) => b.id === bId)!;
              const Icon = block.icon;
              const lit = isShowing && showingIdx === i;
              const done = !isShowing && i < playerInput.length;
              return (
                <div
                  key={`${bId}-${i}`}
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 font-black transition-all ${
                    lit
                      ? "scale-125 border-amber-400 bg-amber-200 text-amber-900 shadow-md"
                      : done
                      ? "border-[#58cc02] bg-[#d7ffb8] text-[#46a302]"
                      : "border-slate-200 bg-white text-slate-300"
                  }`}
                >
                  {lit || done ? <Icon className="h-7 w-7" /> : "?"}
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {SEQ_BLOCKS.map((b) => {
              const Icon = b.icon;
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={isShowing}
                  onClick={() => handlePick(b.id)}
                  className={`duo-btn ${b.cls} flex items-center justify-center gap-2 rounded-2xl py-4 text-lg font-black disabled:opacity-50`}
                >
                  <Icon className="h-6 w-6" />
                  <span>{b.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              disabled={isShowing}
              onClick={() => playPattern(pattern)}
              className="inline-flex items-center gap-1.5 text-xs font-black text-sky-600 hover:underline disabled:opacity-40"
            >
              <LuRepeat className="h-3.5 w-3.5" />
              <span>Replay Sequence</span>
            </button>
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-3xl bg-slate-50 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-purple-100 text-purple-600">
            <LuTrophy className="h-9 w-9" />
          </div>
          <h3 className="mt-3 text-2xl font-black text-slate-900">
            {status === "won" ? "Sequence Master!" : "Good Try!"}
          </h3>
          <p className="mt-1 text-sm font-bold text-slate-600">
            {status === "won"
              ? "You remembered every coding sequence! +50 XP & +20 Gems!"
              : "Give it another spin — your memory is getting stronger!"}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRound(1);
                setPattern(["right", "up"]);
                setHearts(3);
                setStatus("playing");
                setFeedback(null);
              }}
              className="duo-btn duo-green inline-flex items-center gap-1.5 rounded-2xl px-6 py-3 text-sm font-black"
            >
              <LuRepeat className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="duo-btn duo-white rounded-2xl px-6 py-3 text-sm font-black"
            >
              All Games
            </button>
          </div>
        </div>
      )}

      {feedback && status === "playing" && (
        <div
          className={`animate-slide-up mt-4 rounded-2xl px-4 py-2.5 text-center text-sm font-black ${
            feedback.type === "good"
              ? "bg-[#d7ffb8] text-[#46a302]"
              : "bg-[#ffdfe0] text-[#ea2b2b]"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}

/* ---------------- GAME 3: MAGIC BOX CATCHER (VARIABLES LANE GAME) ---------------- */
type CatchItemType = "star" | "apple" | "rocket";
const CATCH_ITEMS: CatchItemType[] = ["star", "apple", "rocket"];

function CatchItemIcon({ type, className = "h-8 w-8" }: { type: CatchItemType; className?: string }) {
  if (type === "star") return <LuStar className={`${className} fill-amber-400 text-amber-500`} />;
  if (type === "apple") return <LuApple className={`${className} text-rose-500`} />;
  return <LuRocket className={`${className} text-indigo-600`} />;
}

interface FallingObj {
  id: number;
  lane: number;
  row: number;
  kind: CatchItemType;
}

function MagicBoxCatcherGame({
  audioEnabled,
  onExit,
  onWin,
}: {
  audioEnabled: boolean;
  onExit: () => void;
  onWin: (score: number) => void;
}) {
  const TARGET_CATCHES = 6;
  const [boxLane, setBoxLane] = useState(1);
  const [targetKind, setTargetKind] = useState<CatchItemType>("star");
  const [falling, setFalling] = useState<FallingObj[]>([]);
  const [caught, setCaught] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [msg, setMsg] = useState("Move myBox left or right to catch Stars!");
  const boxLaneRef = useRef(boxLane);
  const targetRef = useRef(targetKind);

  useEffect(() => {
    boxLaneRef.current = boxLane;
  }, [boxLane]);

  useEffect(() => {
    targetRef.current = targetKind;
  }, [targetKind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setBoxLane((l) => Math.max(0, l - 1));
      if (e.key === "ArrowRight") setBoxLane((l) => Math.min(2, l + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    let idCounter = 1;

    const tick = window.setInterval(() => {
      setFalling((prev) => {
        const moved = prev.map((o) => ({ ...o, row: o.row + 1 }));
        const remaining: FallingObj[] = [];

        for (const obj of moved) {
          if (obj.row >= 4) {
            if (obj.lane === boxLaneRef.current) {
              if (obj.kind === targetRef.current) {
                playCorrectSound(audioEnabled);
                setCaught((c) => {
                  const next = c + 1;
                  if (next >= TARGET_CATCHES) {
                    playFanfareSound(audioEnabled);
                    setStatus("won");
                    onWin(60);
                  } else if (next === 3) {
                    setTargetKind("apple");
                    setMsg("Variable updated! Now catch Apples!");
                  } else {
                    setMsg(`Awesome! Caught a ${obj.kind} in myBox!`);
                  }
                  return next;
                });
              } else {
                playWrongSound(audioEnabled);
                setMsg(`Oops! myBox wanted ${targetRef.current}, not ${obj.kind}!`);
                setHearts((h) => {
                  const nh = h - 1;
                  if (nh <= 0) setStatus("lost");
                  return nh;
                });
              }
            }
          } else {
            remaining.push(obj);
          }
        }

        if (Math.random() < 0.65) {
          const lane = Math.floor(Math.random() * 3);
          const kind =
            Math.random() < 0.55
              ? targetRef.current
              : CATCH_ITEMS[Math.floor(Math.random() * CATCH_ITEMS.length)];
          remaining.push({ id: idCounter++, lane, row: 0, kind });
        }

        return remaining;
      });
    }, 650);

    return () => window.clearInterval(tick);
  }, [audioEnabled, onWin, status]);

  const pct = Math.min(100, Math.round((caught / TARGET_CATCHES) * 100));

  return (
    <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-lg">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="text-slate-400 hover:text-slate-700"
          aria-label="Exit game"
        >
          <LuX className="h-6 w-6" />
        </button>
        <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
          <div className="absolute top-1 left-2 right-2 h-1 rounded-full bg-white/30" />
        </div>
        <HeartsRow count={hearts} />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-3">
        <span className="inline-flex items-center gap-2 font-mono text-sm font-black text-emerald-950">
          <span>myBox =</span>
          <CatchItemIcon type={targetKind} className="h-5 w-5" />
          <span className="capitalize">{targetKind}</span>
        </span>
        <span className="text-xs font-black text-emerald-800">
          Caught {caught}/{TARGET_CATCHES}
        </span>
      </div>

      {status === "playing" ? (
        <>
          <div className="mt-4 grid grid-cols-3 gap-2 rounded-3xl bg-gradient-to-b from-sky-100 to-emerald-50 p-3">
            {[0, 1, 2].map((lane) => (
              <div
                key={lane}
                className="flex flex-col justify-between gap-1 rounded-2xl bg-white/60 p-2"
              >
                {[0, 1, 2, 3].map((row) => {
                  const obj = falling.find((f) => f.lane === lane && f.row === row);
                  return (
                    <div
                      key={row}
                      className="flex h-11 items-center justify-center"
                    >
                      {obj && <CatchItemIcon type={obj.kind} className="h-8 w-8" />}
                    </div>
                  );
                })}
                <div
                  className={`flex h-14 items-center justify-center rounded-2xl border-2 transition-all ${
                    boxLane === lane
                      ? "scale-105 border-[#58cc02] bg-[#d7ffb8] text-[#46a302] shadow-sm"
                      : "border-transparent"
                  }`}
                >
                  {boxLane === lane && <LuBox className="h-8 w-8" />}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setBoxLane((l) => Math.max(0, l - 1))}
              className="duo-btn duo-blue inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black"
            >
              <LuArrowLeft className="h-5 w-5" />
              <span>Move Left</span>
            </button>
            <button
              type="button"
              onClick={() => setBoxLane((l) => Math.min(2, l + 1))}
              className="duo-btn duo-blue inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black"
            >
              <span>Move Right</span>
              <LuArrowRight className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-3 text-center text-xs font-extrabold text-slate-600">
            {msg} (Tip: Arrow keys also work!)
          </p>
        </>
      ) : (
        <div className="mt-6 rounded-3xl bg-slate-50 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
            <LuTrophy className="h-9 w-9" />
          </div>
          <h3 className="mt-3 text-2xl font-black text-slate-900">
            {status === "won" ? "Variable Pro!" : "Almost There!"}
          </h3>
          <p className="mt-1 text-sm font-bold text-slate-600">
            {status === "won"
              ? "You stored all the right values in myBox! +60 XP & +20 Gems!"
              : "Try catching only the item shown in myBox!"}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setCaught(0);
                setHearts(3);
                setFalling([]);
                setTargetKind("star");
                setStatus("playing");
                setMsg("Move myBox left or right to catch Stars!");
              }}
              className="duo-btn duo-green inline-flex items-center gap-1.5 rounded-2xl px-6 py-3 text-sm font-black"
            >
              <LuRepeat className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="duo-btn duo-white rounded-2xl px-6 py-3 text-sm font-black"
            >
              All Games
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- ARCADE LAUNCHER ---------------- */
export default function PlayableKidsGames({ audioEnabled, onEarnXp }: Props) {
  const [activeGame, setActiveGame] = useState<GameId>("menu");

  if (activeGame === "bug_squish") {
    return (
      <BugSquishGame
        audioEnabled={audioEnabled}
        onExit={() => setActiveGame("menu")}
        onWin={() => onEarnXp?.(40, 15)}
      />
    );
  }

  if (activeGame === "sequence_express") {
    return (
      <SequenceExpressGame
        audioEnabled={audioEnabled}
        onExit={() => setActiveGame("menu")}
        onWin={() => onEarnXp?.(50, 20)}
      />
    );
  }

  if (activeGame === "box_catcher") {
    return (
      <MagicBoxCatcherGame
        audioEnabled={audioEnabled}
        onExit={() => setActiveGame("menu")}
        onWin={() => onEarnXp?.(60, 20)}
      />
    );
  }

  const GAMES = [
    {
      id: "bug_squish" as const,
      title: "Bug Squish Rush",
      concept: "IF Conditions",
      desc: "Follow the IF rule — squish Bugs, dodge Stars and Gems!",
      icon: LuBug,
      iconBg: "bg-[#d7ffb8] text-[#46a302]",
      btn: "duo-green",
      border: "border-[#58cc02]/40",
      xp: "+40 XP",
    },
    {
      id: "sequence_express" as const,
      title: "Sequence Express",
      concept: "Sequencing & Memory",
      desc: "Watch Pip's blocks light up, then tap them in exact order!",
      icon: LuPuzzle,
      iconBg: "bg-sky-100 text-[#1cb0f6]",
      btn: "duo-blue",
      border: "border-[#1cb0f6]/40",
      xp: "+50 XP",
    },
    {
      id: "box_catcher" as const,
      title: "Magic Box Catcher",
      concept: "Variables",
      desc: "Slide myBox across 3 lanes to catch matching treasures!",
      icon: LuBox,
      iconBg: "bg-amber-100 text-amber-600",
      btn: "duo-gold",
      border: "border-[#ffc800]/60",
      xp: "+60 XP",
    },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {GAMES.map((g) => {
        const Icon = g.icon;
        return (
          <div
            key={g.id}
            className={`flex flex-col justify-between rounded-3xl border-2 ${g.border} bg-white p-6 shadow-sm`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">
                  {g.concept}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-800">
                  {g.xp}
                </span>
              </div>
              <div
                className={`mt-4 flex h-14 w-14 items-center justify-center rounded-2xl ${g.iconBg}`}
              >
                <Icon className="h-8 w-8" />
              </div>
              <h3 className="mt-3 text-xl font-black text-slate-900">
                {g.title}
              </h3>
              <p className="mt-1 text-sm font-bold text-slate-600">{g.desc}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                playPopSound(audioEnabled);
                setActiveGame(g.id);
              }}
              className={`duo-btn ${g.btn} mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black`}
            >
              <LuPlay className="h-4 w-4 fill-current" />
              <span>PLAY NOW</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
