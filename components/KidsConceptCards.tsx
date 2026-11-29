"use client";

import { useState } from "react";
import {
  LuApple,
  LuArrowRight,
  LuBox,
  LuCircleHelp,
  LuCloudRain,
  LuGlasses,
  LuMountain,
  LuPawPrint,
  LuRepeat,
  LuRocket,
  LuSparkles,
  LuStar,
  LuSun,
  LuUmbrella,
  LuVolume2,
  LuZap,
} from "react-icons/lu";
import { speakNarration } from "@/lib/narration";

interface Props {
  audioEnabled: boolean;
  onCompanionSpeak: (msg: string) => void;
}

const BOX_ITEMS = [
  { id: "star", label: "Star", icon: LuStar, color: "text-amber-500" },
  { id: "apple", label: "Apple", icon: LuApple, color: "text-rose-500" },
  { id: "rocket", label: "Rocket", icon: LuRocket, color: "text-indigo-500" },
  { id: "dino", label: "Dino", icon: LuMountain, color: "text-emerald-600" },
];

export default function KidsConceptCards({ audioEnabled, onCompanionSpeak }: Props) {
  const [boxValue, setBoxValue] = useState(BOX_ITEMS[0]);
  const [loopCount, setLoopCount] = useState(3);
  const [hopTrigger, setHopTrigger] = useState(0);
  const [isRaining, setIsRaining] = useState(true);

  const speak = (text: string) => {
    onCompanionSpeak(text);
    speakNarration(text, audioEnabled);
  };

  const ActiveBoxIcon = boxValue.icon;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Card 1: Variable as a Container */}
      <div className="rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
            CONCEPT 1 • VARIABLE
          </span>
          <button
            type="button"
            onClick={() =>
              speak(
                `A variable is like a magic box with a name! Right now, myBox holds a ${boxValue.label}. Tap another item to swap what is inside!`
              )
            }
            className="duo-btn duo-green inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
          >
            <LuVolume2 className="h-3.5 w-3.5" />
            <span>Listen</span>
          </button>
        </div>

        <h3 className="mt-3 flex items-center gap-2 text-xl font-black text-slate-900">
          <LuBox className="h-6 w-6 text-emerald-600" />
          <span>Variable = Magic Box</span>
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Tap an item to put it inside the labeled box!
        </p>

        <div className="mt-4 flex flex-col items-center rounded-2xl bg-gradient-to-b from-emerald-50 to-teal-50 p-5">
          <span className="rounded-full bg-emerald-600 px-3 py-0.5 font-mono text-xs font-bold text-white">
            myBox
          </span>
          <div
            key={boxValue.id}
            className="animate-pop-in mt-2 flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-dashed border-emerald-400 bg-white shadow-inner"
          >
            <ActiveBoxIcon className={`h-12 w-12 ${boxValue.color}`} />
          </div>
          <p className="mt-2 text-xs font-extrabold text-emerald-900">
            Inside myBox: <span className="underline">{boxValue.label}</span>
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {BOX_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setBoxValue(item);
                    speak(`Awesome! Now myBox holds a ${item.label}!`);
                  }}
                  className={`duo-btn inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-black ${
                    boxValue.id === item.id ? "duo-green" : "duo-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Card 2: Sequencing */}
      <div className="rounded-3xl border-2 border-sky-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-black text-sky-800">
            CONCEPT 2 • SEQUENCING
          </span>
          <button
            type="button"
            onClick={() =>
              speak(
                "Sequencing means doing steps in the right order! First step 1, then step 2, then step 3!"
              )
            }
            className="duo-btn duo-blue inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
          >
            <LuVolume2 className="h-3.5 w-3.5" />
            <span>Listen</span>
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
            { num: "1", icon: LuRocket, label: "Prep", color: "text-sky-600" },
            { num: "2", icon: LuZap, label: "Boost", color: "text-amber-500" },
            { num: "3", icon: LuSparkles, label: "Launch!", color: "text-emerald-600" },
          ].map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="flex items-center gap-2">
                <div className="flex flex-col items-center rounded-2xl bg-white px-4 py-3 shadow-xs">
                  <span className="text-xs font-black text-sky-500">
                    Step {step.num}
                  </span>
                  <Icon className={`mt-1.5 h-8 w-8 ${step.color}`} />
                  <span className="mt-1.5 text-xs font-bold text-slate-700">
                    {step.label}
                  </span>
                </div>
                {idx < 2 && (
                  <LuArrowRight className="h-5 w-5 text-sky-400" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 3: Loops */}
      <div className="rounded-3xl border-2 border-orange-200 bg-white p-6 shadow-sm">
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
            className="duo-btn duo-gold inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
          >
            <LuVolume2 className="h-3.5 w-3.5" />
            <span>Listen</span>
          </button>
        </div>

        <h3 className="mt-3 flex items-center gap-2 text-xl font-black text-slate-900">
          <LuRepeat className="h-6 w-6 text-orange-500" />
          <span>Repeat Power</span>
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
                className={`duo-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-black ${
                  loopCount === n ? "duo-gold" : "duo-white"
                }`}
              >
                <LuRepeat className="h-4 w-4" />
                <span>×{n}</span>
              </button>
            ))}
          </div>
          <div key={hopTrigger} className="mt-4 flex justify-center gap-3">
            {Array.from({ length: loopCount }).map((_, i) => (
              <span
                key={i}
                className="animate-pop-in inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-xs"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <LuPawPrint className="h-7 w-7" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card 4: Conditions */}
      <div className="rounded-3xl border-2 border-violet-200 bg-white p-6 shadow-sm">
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
            className="duo-btn duo-purple inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
          >
            <LuVolume2 className="h-3.5 w-3.5" />
            <span>Listen</span>
          </button>
        </div>

        <h3 className="mt-3 flex items-center gap-2 text-xl font-black text-slate-900">
          <LuCircleHelp className="h-6 w-6 text-violet-600" />
          <span>Smart Choices</span>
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
              className={`duo-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-black ${
                isRaining ? "duo-purple" : "duo-white"
              }`}
            >
              <LuCloudRain className="h-4 w-4" />
              <span>Rainy</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRaining(false);
                speak("It is sunny! IF sun, THEN put on sunglasses!");
              }}
              className={`duo-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-black ${
                !isRaining ? "duo-gold" : "duo-white"
              }`}
            >
              <LuSun className="h-4 w-4" />
              <span>Sunny</span>
            </button>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-xs">
            {isRaining ? (
              <LuCloudRain className="h-8 w-8 text-sky-500" />
            ) : (
              <LuSun className="h-8 w-8 text-amber-500" />
            )}
            <span className="text-xs font-black text-violet-600">THEN</span>
            {isRaining ? (
              <LuUmbrella className="h-8 w-8 text-violet-600" />
            ) : (
              <LuGlasses className="h-8 w-8 text-amber-600" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
