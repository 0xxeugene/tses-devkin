"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LuArrowRight,
  LuFlame,
  LuGem,
  LuRefreshCw,
  LuStar,
} from "react-icons/lu";

interface GuardianSummary {
  household: string;
  learner: {
    id: string;
    name: string;
    age: number;
    level: string;
    selectedInterests: string[];
  };
  metrics: {
    xp: number;
    coins: number;
    stars: number;
    streakDays: number;
    completedCount: number;
    totalLessons: number;
    completionPercent: number;
    badgesCount: number;
  };
  badges: { id: string; name: string; icon: string; earnedAt: string }[];
  lessonBreakdown: {
    id: string;
    title: string;
    concept: string;
    level: string;
    status: "completed" | "in_progress" | "unlocked" | "locked";
    starsEarned: number;
    completedAt: string | null;
    savedBlocksCount: number;
  }[];
  recentProjects: {
    id: string;
    title: string;
    blocks: string[];
    emoji: string;
  }[];
}

export default function GuardianViewPage() {
  const [summary, setSummary] = useState<GuardianSummary | null>(null);

  const loadSummary = () => {
    fetch("/api/guardian/summary")
      .then((r) => r.json())
      .then((data) => setSummary(data))
      .catch(() => {});
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (!summary) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 text-center text-sm font-semibold text-slate-500">
        Loading Guardian Progress Report...
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            Guardian Dashboard Sync • {summary.household}
          </span>
          <h1 className="mt-2 text-2xl font-black text-slate-900">
            {summary.learner.name}&apos;s Learning Progress (Age {summary.learner.age})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Proficiency Tier:{" "}
            <strong className="capitalize">{summary.learner.level}</strong> •
            Interests:{" "}
            <span className="capitalize">
              {summary.learner.selectedInterests.join(", ")}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadSummary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <LuRefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Live Data</span>
          </button>
          <Link
            href="/kids/engine"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <span>Open Child&apos;s Engine</span>
            <LuArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Curriculum</p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {summary.metrics.completedCount}/{summary.metrics.totalLessons}
          </p>
          <p className="text-xs font-semibold text-emerald-600">
            {summary.metrics.completionPercent}% complete
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">XP &amp; Gems</p>
          <p className="mt-1 text-2xl font-black text-indigo-700">
            {summary.metrics.xp} XP
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600">
            <LuGem className="h-3.5 w-3.5" />
            <span>{summary.metrics.coins} Gems</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Stars Earned</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-2xl font-black text-amber-500">
            <LuStar className="h-6 w-6 fill-amber-400" />
            <span>{summary.metrics.stars}</span>
          </p>
          <p className="text-xs font-semibold text-slate-500">
            {summary.metrics.badgesCount} Badges unlocked
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Learning Streak</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-2xl font-black text-orange-600">
            <LuFlame className="h-6 w-6 fill-orange-500" />
            <span>{summary.metrics.streakDays} Days</span>
          </p>
          <p className="text-xs font-semibold text-slate-500">Active this week</p>
        </div>
      </section>

      {/* Lesson Completion Table */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-black text-slate-900">
          Visual Curriculum &amp; Saved Activity State
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                <th className="py-3 pr-4">Lesson</th>
                <th className="py-3 pr-4">Concept</th>
                <th className="py-3 pr-4">Level</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Saved Blocks</th>
                <th className="py-3">Stars</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.lessonBreakdown.map((row) => (
                <tr key={row.id}>
                  <td className="py-3.5 pr-4 font-bold text-slate-900">
                    {row.title}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-600">{row.concept}</td>
                  <td className="py-3.5 pr-4 capitalize text-slate-600">
                    {row.level}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        row.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : row.status === "in_progress"
                          ? "bg-amber-100 text-amber-800"
                          : row.status === "unlocked"
                          ? "bg-sky-100 text-sky-800"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {row.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-slate-600">
                    {row.savedBlocksCount} blocks
                  </td>
                  <td className="py-3.5">
                    {row.starsEarned > 0 ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: row.starsEarned }).map((_, i) => (
                          <LuStar key={i} className="h-4 w-4 fill-amber-400" />
                        ))}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
