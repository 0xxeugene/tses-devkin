import Link from "next/link";

const MODULES = [
  {
    badge: "Spec 1 • Ages 4–8",
    title: "Kids Mode Learning Dashboard",
    subtitle: "The playful game-like home hub for early learners",
    href: "/kids",
    cta: "Open Kids Mode",
    gradient: "from-amber-400 via-orange-400 to-pink-500",
    bg: "bg-amber-50/70 border-amber-200",
    emoji: "🦊",
    highlights: [
      "6 visual sections: My Adventures, Learn, Play, My Projects, My Rewards, Achievements",
      "Pip the Fox companion with Web Speech audio narration & replay",
      "Animated concept cards (e.g., Variable as a Magic Box)",
      "Beginner / Intermediate / Expert levels + interest filters + reduced-motion",
    ],
  },
  {
    badge: "Spec 2 • Ages 4–8",
    title: "Gamified Visual Learning Engine",
    subtitle:
      "ScratchJr-inspired block coding + Learn → Play → Assess → Reward → Unlock",
    href: "/kids/engine",
    cta: "Launch Visual Engine",
    gradient: "from-sky-500 via-indigo-500 to-violet-500",
    bg: "bg-sky-50/70 border-sky-200",
    emoji: "🧩",
    highlights: [
      "Draggable & clickable visual blocks (Motion, Loops, Variables, If-Conditions)",
      "Live animated grid stage with Run, Step, Undo, Restart & instant feedback",
      "Post-lesson mini-quiz, celebration stars/XP/coins, and prerequisite unlocking",
      "Backed by live APIs that save programs & prevent duplicate rewards",
    ],
  },
  {
    badge: "Spec 3 • Ages 9–15",
    title: "Guided Learning Dashboard",
    subtitle: "Transition from visual blocks to real software engineering",
    href: "/teen",
    cta: "Open Guided Studio",
    gradient: "from-emerald-500 via-teal-500 to-cyan-600",
    bg: "bg-slate-900 text-white border-slate-800",
    dark: true,
    emoji: "⚡",
    highlights: [
      "4 career-inspired tracks: Game Dev, Web Dev, AI & Data, App Dev",
      "Real languages: HTML/CSS, JavaScript, TypeScript, Python",
      "Blocks-to-Code Bridge + live interactive code sandbox with instant output",
      "Structured missions, XP streaks, skill tree, and independent project studio",
    ],
  },
];

export default function PrototypeHubPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 text-white shadow-xl sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-200">
            Interactive Concept Prototype
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            DevKin Multi-Age Learning Experience
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            One unified progression journey across two distinct age interfaces —
            from playful, audio-guided visual block coding for ages 4–8 to
            structured real-code engineering studios for ages 9–15, all synced
            with the Guardian Progress View.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/kids"
              className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300"
            >
              🦊 Demo Kids Mode (4–8)
            </Link>
            <Link
              href="/kids/engine"
              className="rounded-2xl bg-sky-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-sky-300"
            >
              🧩 Demo Visual Engine (4–8)
            </Link>
            <Link
              href="/teen"
              className="rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-emerald-300"
            >
              ⚡ Demo Guided Studio (9–15)
            </Link>
            <Link
              href="/guardian"
              className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              👨‍👩‍👧 Guardian Progress View
            </Link>
          </div>
        </div>
      </section>

      {/* How the 3 Specs Relate */}
      <section className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 sm:p-6">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-indigo-900">
          Are the 3 specifications the same?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-indigo-950/90">
          <strong>No — they are three distinct, complementary layers:</strong>{" "}
          <strong>Spec 1</strong> is the playful{" "}
          <em>Kids Mode Dashboard (Ages 4–8)</em> (navigation hub, companion,
          narration, rewards, and concept cards). <strong>Spec 2</strong> is the{" "}
          <em>Visual Block-Coding &amp; Assessment Engine</em> (frontend stage +
          backend validation/progression APIs) that powers the lessons inside
          Kids Mode. <strong>Spec 3</strong> is a separate{" "}
          <em>Guided Learning Dashboard (Ages 9–15)</em> that bridges older
          learners into real HTML/CSS, JS, TypeScript, and Python coding.
        </p>
      </section>

      {/* 3 Main Prototype Modules */}
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        {MODULES.map((mod) => (
          <div
            key={mod.title}
            className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${mod.bg}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    mod.dark
                      ? "bg-white/10 text-emerald-300"
                      : "bg-white text-slate-700 shadow-xs"
                  }`}
                >
                  {mod.badge}
                </span>
                <span className="text-3xl" aria-hidden="true">
                  {mod.emoji}
                </span>
              </div>

              <h3
                className={`mt-4 text-xl font-black tracking-tight ${
                  mod.dark ? "text-white" : "text-slate-900"
                }`}
              >
                {mod.title}
              </h3>
              <p
                className={`mt-1 text-sm font-medium ${
                  mod.dark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {mod.subtitle}
              </p>

              <ul className="mt-5 space-y-2.5 text-sm">
                {mod.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-emerald-500">✔</span>
                    <span
                      className={mod.dark ? "text-slate-200" : "text-slate-700"}
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={mod.href}
              className={`mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r ${mod.gradient} px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:opacity-95`}
            >
              {mod.cta} →
            </Link>
          </div>
        ))}
      </section>
    </main>
  );
}
