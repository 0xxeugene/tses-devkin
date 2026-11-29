"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCircleDot,
  LuCoins,
  LuPlay,
  LuRotateCcw,
} from "react-icons/lu";
import { playCorrectSound, playWrongSound } from "@/lib/sounds";

interface Props {
  coinPoints?: number;
}

export default function TeenPlayableGame({ coinPoints = 10 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const playerXRef = useRef(150);
  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let frame = 0;
    let localScore = 0;
    playerXRef.current = canvas.width / 2;

    const entities: { x: number; y: number; speed: number; type: "coin" | "meteor" }[] = [];

    const loop = () => {
      frame++;
      // Move player
      if (keysRef.current.left) playerXRef.current = Math.max(20, playerXRef.current - 5);
      if (keysRef.current.right)
        playerXRef.current = Math.min(canvas.width - 20, playerXRef.current + 5);

      // Spawn entities
      if (frame % 32 === 0) {
        entities.push({
          x: 20 + Math.random() * (canvas.width - 40),
          y: -10,
          speed: 2.3 + Math.random() * 1.4,
          type: Math.random() < 0.62 ? "coin" : "meteor",
        });
      }

      // Clear background
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars backdrop
      ctx.fillStyle = "rgba(148,163,184,0.35)";
      for (let i = 0; i < 16; i++) {
        ctx.fillRect((i * 47 + frame) % canvas.width, (i * 31) % canvas.height, 2, 2);
      }

      // Draw player ship
      const px = playerXRef.current;
      const py = canvas.height - 26;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(px, py - 14);
      ctx.lineTo(px - 14, py + 12);
      ctx.lineTo(px + 14, py + 12);
      ctx.closePath();
      ctx.fill();

      // Update & draw entities
      for (let i = entities.length - 1; i >= 0; i--) {
        const e = entities[i];
        e.y += e.speed;

        if (e.type === "coin") {
          ctx.fillStyle = "#ffc800";
          ctx.beginPath();
          ctx.arc(e.x, e.y, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#ff4b4b";
          ctx.beginPath();
          ctx.arc(e.x, e.y, 10, 0, Math.PI * 2);
          ctx.fill();
        }

        // Collision check
        const dist = Math.hypot(e.x - px, e.y - py);
        if (dist < 22) {
          entities.splice(i, 1);
          if (e.type === "coin") {
            localScore += coinPoints;
            setScore(localScore);
            playCorrectSound(true);
          } else {
            playWrongSound(true);
            setGameOver(true);
            setPlaying(false);
            return;
          }
          continue;
        }

        if (e.y > canvas.height + 20) {
          entities.splice(i, 1);
        }
      }

      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animId);
  }, [playing, coinPoints]);

  const startGame = () => {
    setScore(0);
    setGameOver(false);
    setPlaying(true);
  };

  return (
    <div className="mt-3 rounded-2xl border border-slate-700 bg-slate-950 p-3">
      <div className="mb-2 flex items-center justify-between text-xs font-bold">
        <span className="inline-flex items-center gap-1 text-amber-400">
          <LuCoins className="h-3.5 w-3.5" />
          <span>Score: {score}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <span>+{coinPoints} pts/coin • Dodge</span>
          <LuCircleDot className="h-3.5 w-3.5 text-rose-500" />
          <span>Meteors</span>
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={340}
        height={190}
        className="mx-auto w-full rounded-xl border border-slate-800 bg-slate-950"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onMouseDown={() => (keysRef.current.left = true)}
            onMouseUp={() => (keysRef.current.left = false)}
            onMouseLeave={() => (keysRef.current.left = false)}
            onTouchStart={() => (keysRef.current.left = true)}
            onTouchEnd={() => (keysRef.current.left = false)}
            className="duo-btn duo-blue inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-black"
          >
            <LuArrowLeft className="h-3.5 w-3.5" />
            <span>Left</span>
          </button>
          <button
            type="button"
            onMouseDown={() => (keysRef.current.right = true)}
            onMouseUp={() => (keysRef.current.right = false)}
            onMouseLeave={() => (keysRef.current.right = false)}
            onTouchStart={() => (keysRef.current.right = true)}
            onTouchEnd={() => (keysRef.current.right = false)}
            className="duo-btn duo-blue inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-black"
          >
            <span>Right</span>
            <LuArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="duo-btn duo-green inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black"
        >
          {playing ? (
            <>
              <LuRotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </>
          ) : gameOver ? (
            <>
              <LuPlay className="h-3.5 w-3.5 fill-current" />
              <span>Game Over — Retry</span>
            </>
          ) : (
            <>
              <LuPlay className="h-3.5 w-3.5 fill-current" />
              <span>Play Live Game</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

