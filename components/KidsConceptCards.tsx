"use client";

import { useState } from "react";
import { speakNarration } from "@/lib/narration";

interface Props {
  audioEnabled: boolean;
  onCompanionSpeak: (msg: string) => void;
}

const BOX_ITEMS = [
  { id: "star", emoji: "⭐", label: "Star" },
  { id: "apple", emoji: "🍎", label: "Apple" },
  { id: "rocket", emoji: "🚀", label: "Rocket" },
  { id: "dino", emoji: "🦕", label: "Dino" },
];

export default function KidsConceptCards({ audioEnabled, onCompanionSpeak }: Props) {
  // Interactive Variable Box state
  const [boxValue, setBoxValue] = useState(BOX_ITEMS[0]);
  // Interactive Loop counter state
  const [loopCount, setLoopCount] = useState(3);
  const [hopTrigger, setHopTrigger] = useState(0);
  // Interactive Condition state
  const [isRaining, setIsRaining] = useState(true);

  const speak = (text: string) => {
    onCompanionSpeak(text);
    speakNarration(text, audioEnabled);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Card 1: Variable as a Container */}
      <div className="rounded-3xl border-4 border-emerald-200 bg-white p-6 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
            CONCEPT 1 • VARIABLE
          </span>
          <button
            type="button"
            onClick={() =>
              speak(
                `A variable is like a magic box with a name! Right now, myBox holds a ${boxValue.label}. Tap another toy to swap what is inside!`
              )
            }
            className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-300"
          >
            🔊 Listen
          </button>
        </div>

        <h3 className="mt-3 text-xl font-black text-slate-900">
          Variable = Magic Box 📦
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Tap a toy to put it inside the labeled box!
        </p>

        {/* Animated Container Visualization */}
        <div className="mt-4 flex flex-col items-center rounded-2xl bg-gradient-to-b from-emerald-50 to-teal-50 p-5">
          <span className="rounded-full bg-emerald-600 px-3 py-0.5 font-mono text-xs font-bold text-white">
            myBox
          </span>
          <div
            key={boxValue.id}
            className="animate-pop-in mt-2 flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-dashed border-emerald-400 bg-white text-5xl shadow-inner"
          >
            {boxValue.emoji}
          </div>
          <p className="mt-2 text-xs font-extrabold text-emerald-900">
            Inside myBox: <span className="underline">{boxValue.label}</span>
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {BOX_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setBoxValue(item);
                  speak(`Awesome! Now myBox holds a ${item.label}!`);
                }}
                className={`flex items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition ${
                  boxValue.id === item.id
                    ? "border-emerald-500 bg-emerald-500 text-white scale-105"
                    : "border-emerald-200 bg-white text-slate-800 hover:bg-emerald-50"
                }`}
              >
                <span className="text-lg">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Card 2: Sequencing */}
      <div className="rounded-3xl border-4 border-sky-200 bg-white p-6 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-black text-sky-800">
            CONCEPT 2 • SEQUENCING
          </span>
          <button
            type="button"
            onClick={() =>
              speak(
                "Sequencing means doing steps in the right order! First wake up, second brush teeth, third play and code!"
              )
            }
            className="rounded-full bg-sky-500 px-3 py-1 text-xs font-extrabold text-white shadow-xs hover:bg-sky-600 focus:outline-none focus:ring-4 focus:ring-sky-300"
          >
            🔊 Listen
          </button>
        </div>

        <h3 className="mt-3 text-xl font-black text-slate-900">
          Order Matters! 1 → 2 → 3
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Computers follow your blocks from left to right.
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-sky-50 p-5">
          {[
            { num: "1", emoji: "🧦", label: "Socks" },
            { num: "2", emoji: "👟", label: "Shoes" },
            { num: "3", emoji: "🏃", label: "Run!" },
          ].map((step, idx) => (
            <div key={step.num} className="flex items-center gap-2">
              <div className="flex flex-col items-center rounded-2xl bg-white px-4 py-3 shadow-xs">
                <span className="text-xs font-black text-sky-500">
                  Step {step.num}
                </span>
                <span className="mt-1 text-3xl">{step.emoji}</span>
                <span className="mt-1 text-xs font-bold text-slate-700">
                  {step.label}
                </span>
              </div>
              {idx < 2 && (
                <span className="text-xl font-black text-sky-400">➜</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Card 3: Loops */}
      <div className="rounded-3xl border-4 border-orange-200 bg-white p-6 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-black text-orange-800">
            CONCEPT 3 • LOOPS
          </span>
          <button
            type="button"
            onClick={() =>
              speak(
                `A loop repeats an action! Right now Pip will hop ${loopCount} times in a row!`
              )
            }
            className="rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-white shadow-xs hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300"
          >
            🔊 Listen
          </button>
        </div>

        <h3 className="mt-3 text-xl font-black text-slate-900">
          Repeat Power 🔁
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Pick how many times to repeat Pip&apos;s hop!
        </p>

        <div className="mt-4 rounded-2xl bg-orange-50 p-5 text-center">
          <div className="flex justify-center gap-2">
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setLoopCount(n);
                  setHopTrigger((t) => t + 1);
                  speak(`Loop set to ${n}! Hop ${n} times!`);
                }}
                className={`rounded-2xl border-2 px-4 py-2 text-sm font-black transition ${
                  loopCount === n
                    ? "border-orange-500 bg-orange-500 text-white"
                    : "border-orange-200 bg-white text-orange-900 hover:bg-orange-100"
                }`}
              >
                🔁 ×{n}
              </button>
            ))}
          </div>
          <div
            key={hopTrigger}
            className="mt-4 flex justify-center gap-3 text-4xl"
          >
            {Array.from({ length: loopCount }).map((_, i) => (
              <span
                key={i}
                className="animate-pop-in inline-block rounded-2xl bg-white p-2 shadow-xs"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                🦊
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card 4: Conditions */}
      <div className="rounded-3xl border-4 border-violet-200 bg-white p-6 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-black text-violet-800">
            CONCEPT 4 • IF CONDITIONS
          </span>
          <button
            type="button"
            onClick={() =>
              speak(
                isRaining
                  ? "If it is raining, then open the umbrella!"
                  : "If it is sunny, then wear cool sunglasses!"
              )
            }
            className="rounded-full bg-violet-500 px-3 py-1 text-xs font-extrabold text-white shadow-xs hover:bg-violet-600 focus:outline-none focus:ring-4 focus:ring-violet-300"
          >
            🔊 Listen
          </button>
        </div>

        <h3 className="mt-3 text-xl font-black text-slate-900">
          Smart Choices ❓
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Tap the weather to see what Pip decides!
        </p>

        <div className="mt-4 flex flex-col items-center rounded-2xl bg-violet-50 p-5">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setIsRaining(true);
                speak("It is raining! IF rain, THEN open umbrella!");
              }}
              className={`rounded-2xl border-2 px-4 py-2 text-sm font-extrabold ${
                isRaining
                  ? "border-violet-500 bg-violet-600 text-white"
                  : "border-violet-200 bg-white text-violet-900"
              }`}
            >
              🌧️ Rainy
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRaining(false);
                speak("It is sunny! IF sun, THEN put on sunglasses!");
              }}
              className={`rounded-2xl border-2 px-4 py-2 text-sm font-extrabold ${
                !isRaining
                  ? "border-amber-500 bg-amber-400 text-amber-950"
                  : "border-violet-200 bg-white text-violet-900"
              }`}
            >
              ☀️ Sunny
            </button>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-xs">
            <span className="text-3xl">{isRaining ? "🌧️" : "☀️"}</span>
            <span className="text-sm font-black text-violet-600">THEN</span>
            <span className="text-4xl">{isRaining ? "☂️" : "🕶️"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

