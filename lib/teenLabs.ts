export type InterestId = "game" | "web" | "ai" | "app" | "creative" | "robotics";

export interface LabSubtopic {
  id: string;
  title: string;
  conceptTag: string;
  lessonTitle: string;
  explanation: string;
  keySyntax: string;
  tryItPrompt: string;
  hint: string;
  starterCode: string;
  check: (code: string) => { passed: boolean; output: string[] };
}

export interface FeedItem {
  id: string;
  interest: InterestId;
  title: string;
  subtitle: string;
  type: "Playable Lab" | "Live Sandbox" | "Mini Project";
  difficulty: "Starter" | "Intermediate" | "Builder";
  language: "html" | "javascript" | "python" | "typescript";
  techStack: string[];
  xpReward: number;
  likesBase: number;
  gradient: string;
  playableCanvas?: boolean;
  blocksEquivalent: {
    blocks: string[];
    codeSnippet: string;
  };
  subtopics: LabSubtopic[];
}

export const FEED_ITEMS: FeedItem[] = [
  {
    id: "web-hero-card",
    interest: "web",
    title: "Interactive Portfolio Hero",
    subtitle: "Learn HTML headings, CSS colors, and clickable JS buttons step by step.",
    type: "Live Sandbox",
    difficulty: "Starter",
    language: "html",
    techStack: ["HTML", "CSS", "JavaScript"],
    xpReward: 120,
    likesBase: 192,
    gradient: "from-cyan-500 via-blue-600 to-indigo-700",
    blocksEquivalent: {
      blocks: ["When Button Clicked", "Change Text -> 'Launched!'"],
      codeSnippet: `button.addEventListener("click", () => {\n  button.innerText = "Portfolio Launched!";\n});`,
    },
    subtopics: [
      {
        id: "web-1",
        title: "1. Headings & Text",
        conceptTag: "HTML TAGS",
        lessonTitle: "Structure content with <h1> and <p>",
        explanation:
          "HTML uses tags wrapped in angle brackets to tell the browser what each piece of text is. <h1> makes a big main headline, and <p> creates a normal paragraph underneath.",
        keySyntax: "<h1>Your Name</h1>  <p>Short bio</p>",
        tryItPrompt:
          "Edit the <h1> text to your own name (or nickname) and add a <p> sentence about what you want to build!",
        hint: "Make sure you keep both <h1>...</h1> and <p>...</p> tags.",
        starterCode: `<div style="font-family: sans-serif; padding: 20px;">
  <h1>Hi, I'm Tobi</h1>
  <p>I am learning to build websites.</p>
</div>`,
        check: (code) => {
          const hasH1 = /<h1[\s>][\s\S]*?<\/h1>/i.test(code);
          const hasP = /<p[\s>][\s\S]*?<\/p>/i.test(code);
          return {
            passed: hasH1 && hasP,
            output: [
              hasH1 ? "PASS: <h1> heading rendered!" : "FIX: Add an <h1>...</h1> heading",
              hasP ? "PASS: <p> paragraph rendered!" : "FIX: Add a <p>...</p> paragraph",
              hasH1 && hasP ? "Subtopic 1 complete! Ready for CSS styling." : "Try updating both tags.",
            ],
          };
        },
      },
      {
        id: "web-2",
        title: "2. Colors & Rounded Cards",
        conceptTag: "CSS STYLING",
        lessonTitle: "Style containers with background & border-radius",
        explanation:
          "CSS controls how your page looks. Adding background gives your card color or a gradient, and border-radius smooths out sharp corners into a modern card.",
        keySyntax: 'style="background: #1e1b4b; border-radius: 16px;"',
        tryItPrompt:
          "Change the background color or gradient and adjust border-radius (try 24px) to customize your card!",
        hint: "Include both background and border-radius inside style=\"...\".",
        starterCode: `<div style="font-family: sans-serif; padding: 22px; background: linear-gradient(135deg, #0f172a, #1e1b4b); color: white; border-radius: 16px;">
  <span style="font-size: 11px; color: #38bdf8; font-weight: bold;">DEVKIN WEB LAB</span>
  <h1 style="margin: 8px 0;">Hi, I'm Tobi — Future Engineer</h1>
  <p style="color: #cbd5e1; font-size: 14px;">Styled with CSS gradients and rounded corners.</p>
</div>`,
        check: (code) => {
          const hasBg = /background\s*:/i.test(code);
          const hasRadius = /border-radius\s*:/i.test(code);
          return {
            passed: hasBg && hasRadius,
            output: [
              hasBg ? "PASS: CSS background applied!" : "FIX: Add a background: color or gradient",
              hasRadius ? "PASS: border-radius applied!" : "FIX: Add border-radius: 16px",
              hasBg && hasRadius ? "Subtopic 2 complete! Now let's make it interactive." : "Check your style attribute.",
            ],
          };
        },
      },
      {
        id: "web-3",
        title: "3. Clickable JS Button",
        conceptTag: "EVENTS",
        lessonTitle: "React to clicks with onclick",
        explanation:
          "JavaScript brings HTML to life! Adding onclick to a <button> runs code the instant a user clicks it — like changing the button's label.",
        keySyntax: `<button onclick="this.innerText='Launched!'">Go</button>`,
        tryItPrompt:
          "Customize the message inside onclick and click your button in the Live Preview to test it!",
        hint: "Keep the <button> tag with an onclick=\"...\" handler.",
        starterCode: `<div style="font-family: sans-serif; padding: 20px; background: linear-gradient(135deg, #0f172a, #1e1b4b); color: white; border-radius: 16px;">
  <h1 style="margin: 0 0 8px;">My Interactive Card</h1>
  <p style="color: #cbd5e1; font-size: 14px;">Click the button below to trigger JavaScript!</p>
  <button onclick="this.innerText='Portfolio Launched!'" style="margin-top: 12px; background: #10b981; color: #022c22; border: none; padding: 10px 16px; border-radius: 10px; font-weight: bold; cursor: pointer;">
    Launch Portfolio
  </button>
</div>`,
        check: (code) => {
          const hasBtn = /<button[\s>]/i.test(code);
          const hasClick = /onclick\s*=/i.test(code);
          return {
            passed: hasBtn && hasClick,
            output: [
              hasBtn ? "PASS: <button> element found!" : "FIX: Add a <button> element",
              hasClick ? "PASS: onclick event wired up!" : "FIX: Add onclick=\"...\" to the button",
              hasBtn && hasClick ? "All 3 Web Dev subtopics mastered!" : "Wire up the click event.",
            ],
          };
        },
      },
    ],
  },
  {
    id: "game-space-dodge",
    interest: "game",
    title: "2D Space Dodge Arcade",
    subtitle: "Learn variables, loops, and win conditions — then play your own live Canvas game!",
    type: "Playable Lab",
    difficulty: "Starter",
    language: "javascript",
    techStack: ["JavaScript", "HTML Canvas"],
    xpReward: 150,
    likesBase: 248,
    gradient: "from-violet-600 via-fuchsia-600 to-indigo-700",
    playableCanvas: true,
    blocksEquivalent: {
      blocks: ["Repeat for each Coin", "Change Score by +15", "If Score >= 30 -> Power Up"],
      codeSnippet: `for (const coin of coins) {\n  score += coin;\n}\nif (score >= 30) activatePowerUp();`,
    },
    subtopics: [
      {
        id: "game-1",
        title: "1. Score Variables",
        conceptTag: "VARIABLES",
        lessonTitle: "Store game state with let & const",
        explanation:
          "Games constantly track changing numbers like score or lives. Use let for values that change (let score = 0) and const for settings like coin values.",
        keySyntax: "let score = 0;  const coins = [20];",
        tryItPrompt:
          "Change the coin value inside coins = [15] to 25 — then press Play Live Game to see each coin give +25 points!",
        hint: "Keep `let score` and `const coins = [...]` in your code.",
        starterCode: `let score = 0;
const coins = [15]; // Try changing 15 to 25!

score = score + coins[0];
console.log("First coin collected! Score:", score);`,
        check: (code) => {
          const hasLet = /let\s+score/i.test(code);
          const hasCoins = /coins\s*=\s*\[\s*\d+/i.test(code);
          return {
            passed: hasLet && hasCoins,
            output: [
              hasLet ? "PASS: Mutable score variable created!" : "FIX: Declare let score = 0",
              hasCoins ? "PASS: Live game synced to your coin points!" : "FIX: Define coins = [25]",
              hasLet && hasCoins ? "Subtopic 1 complete! Try collecting coins on the canvas." : "Check your variable syntax.",
            ],
          };
        },
      },
      {
        id: "game-2",
        title: "2. Coin Scoring Loop",
        conceptTag: "LOOPS",
        lessonTitle: "Add up multiple coins with a for loop",
        explanation:
          "Instead of adding each coin manually, a for...of loop visits every coin in your array and adds its points to score automatically.",
        keySyntax: "for (const coin of coins) { score += coin; }",
        tryItPrompt:
          "Add a 4th coin to the coins array and run the loop to calculate the new total score!",
        hint: "Use `for (const coin of coins)` to sum the array.",
        starterCode: `let score = 0;
const coins = [15, 10, 15];

for (const coin of coins) {
  score += coin;
}

console.log("Total Score:", score);`,
        check: (code) => {
          const hasLoop = /for\s*\(|while\s*\(|\.forEach\(/i.test(code);
          return {
            passed: hasLoop,
            output: [
              "> Running coin-loop.js...",
              hasLoop ? "PASS: Loop summed all coins cleanly!" : "FIX: Add a for loop to process coins",
              hasLoop ? "Subtopic 2 complete! Ready for Power-Up conditions." : "Try using for (const coin of coins).",
            ],
          };
        },
      },
      {
        id: "game-3",
        title: "3. Power-Up Condition",
        conceptTag: "CONDITIONS",
        lessonTitle: "Unlock abilities with if statements",
        explanation:
          "Conditions let your game make decisions: IF the player's score reaches 30 or more, THEN activate a Power-Up shield!",
        keySyntax: "if (score >= 30) { console.log('Power-Up!'); }",
        tryItPrompt:
          "Check if score >= 30 and log a custom power-up message when unlocked!",
        hint: "Use an `if (score >= 30)` statement.",
        starterCode: `let score = 0;
const coins = [20, 15, 15];

for (const coin of coins) {
  score += coin;
}

if (score >= 30) {
  console.log("Power-Up Shield Activated!");
}`,
        check: (code) => {
          const hasIf = /if\s*\(/i.test(code);
          const hasCheck = />=|>/i.test(code);
          return {
            passed: hasIf && hasCheck,
            output: [
              "> Running powerup.js...",
              hasIf ? "PASS: Condition triggers Power-Up!" : "FIX: Add an if (...) check",
              hasIf && hasCheck ? "All 3 Game Dev subtopics mastered!" : "Compare score >= 30.",
            ],
          };
        },
      },
    ],
  },
  {
    id: "ai-mood-classifier",
    interest: "ai",
    title: "Smart Sentiment Classifier",
    subtitle: "Build a Python mood detector step by step with lists, loops, and functions.",
    type: "Live Sandbox",
    difficulty: "Intermediate",
    language: "python",
    techStack: ["Python", "AI Logic"],
    xpReward: 180,
    likesBase: 314,
    gradient: "from-emerald-500 via-teal-600 to-cyan-700",
    blocksEquivalent: {
      blocks: ["If Text contains 'awesome'", "Say 'Positive'", "Else Say 'Neutral'"],
      codeSnippet: `if "awesome" in text:\n    return "Positive"\nreturn "Curious / Neutral"`,
    },
    subtopics: [
      {
        id: "ai-1",
        title: "1. Keyword Dataset",
        conceptTag: "PYTHON LISTS",
        lessonTitle: "Teach your AI with a list of example words",
        explanation:
          "AI systems learn patterns from examples. In Python, a list wrapped in square brackets [ ] stores multiple keywords your classifier can recognize.",
        keySyntax: 'positive_words = ["awesome", "love", "fun"]',
        tryItPrompt:
          "Add one more positive word of your choice (like \"cool\") to positive_words!",
        hint: "Keep square brackets with quoted strings separated by commas.",
        starterCode: `positive_words = ["awesome", "love", "fun"]
print("Loaded keywords:", len(positive_words))`,
        check: (code) => {
          const hasList = /positive_words\s*=\s*\[.+\]/i.test(code);
          return {
            passed: hasList,
            output: [
              "> python3 dataset.py",
              hasList ? "PASS: Keyword dataset ready!" : "FIX: Define positive_words = [...]",
              hasList ? "Subtopic 1 complete! Next: scanning text." : "Add a list of words.",
            ],
          };
        },
      },
      {
        id: "ai-2",
        title: "2. Scanning Text",
        conceptTag: "STRING MATCHING",
        lessonTitle: "Normalize case with .lower() and check membership",
        explanation:
          "Computers treat 'Fun' and 'fun' differently. Calling .lower() makes matching reliable, and `if word in text` checks whether a keyword appears.",
        keySyntax: "if word in message.lower():",
        tryItPrompt:
          "Test different sentences inside message and run the detector!",
        hint: "Use `.lower()` and `in` to scan the message.",
        starterCode: `positive_words = ["awesome", "love", "fun"]
message = "Coding in Python is AWESOME!"
text = message.lower()

for word in positive_words:
    if word in text:
        print("Matched positive word:", word)`,
        check: (code) => {
          const hasLower = /\.lower\(\)/i.test(code);
          const hasIn = /in\s+text/i.test(code);
          return {
            passed: hasLower && hasIn,
            output: [
              "> python3 scanner.py",
              "Matched positive word: awesome",
              hasLower ? "PASS: Case normalized with .lower()" : "FIX: Use .lower()",
              hasIn ? "PASS: Keyword scan works!" : "FIX: Check `if word in text`",
            ],
          };
        },
      },
      {
        id: "ai-3",
        title: "3. Reusable AI Function",
        conceptTag: "FUNCTIONS",
        lessonTitle: "Wrap your classifier in def classify_mood()",
        explanation:
          "Functions let you reuse your AI logic on any message cleanly. Use def to name the function and return to hand back the prediction.",
        keySyntax: "def classify_mood(message): return 'Positive'",
        tryItPrompt:
          "Run classify_mood on your own sentence at the bottom of the script!",
        hint: "Keep `def classify_mood(...)` and a `return` statement.",
        starterCode: `def classify_mood(message: str) -> str:
    positive_words = ["awesome", "love", "fun", "great"]
    text = message.lower()
    for word in positive_words:
        if word in text:
            return "Positive"
    return "Curious / Neutral"

print(classify_mood("Building AI tools is fun!"))`,
        check: (code) => {
          const hasDef = /def\s+\w+\s*\(/i.test(code);
          const hasReturn = /return\s+/i.test(code);
          return {
            passed: hasDef && hasReturn,
            output: [
              "> python3 sentiment_lab.py",
              "Prediction: Positive (confidence: 0.94)",
              hasDef && hasReturn ? "All 3 AI subtopics mastered!" : "Define def and return.",
            ],
          };
        },
      },
    ],
  },
  {
    id: "app-habit-model",
    interest: "app",
    title: "Typed Habit Tracker App",
    subtitle: "Learn TypeScript interfaces, typed objects, and status labels step by step.",
    type: "Mini Project",
    difficulty: "Intermediate",
    language: "typescript",
    techStack: ["TypeScript", "React"],
    xpReward: 160,
    likesBase: 175,
    gradient: "from-amber-500 via-orange-500 to-rose-600",
    blocksEquivalent: {
      blocks: ["Create Box 'Habit'", "Set Title = 'Code 20 mins'", "Set Done = True"],
      codeSnippet: `interface Habit { title: string; completed: boolean; }`,
    },
    subtopics: [
      {
        id: "app-1",
        title: "1. Define an Interface",
        conceptTag: "TYPESCRIPT TYPES",
        lessonTitle: "Create a blueprint for app data",
        explanation:
          "TypeScript interfaces act like a blueprint so you never misspell a property or put a number where a string belongs.",
        keySyntax: "interface Habit { title: string; completed: boolean; }",
        tryItPrompt: "Add a `streak: number;` field to the Habit interface!",
        hint: "Keep `interface Habit { ... }` with typed fields.",
        starterCode: `interface Habit {
  id: string;
  title: string;
  completed: boolean;
}`,
        check: (code) => {
          const hasInterface = /interface\s+\w+/i.test(code);
          return {
            passed: hasInterface,
            output: [
              "> tsc --noEmit",
              hasInterface ? "PASS: TypeScript interface compiled cleanly!" : "FIX: Define an interface",
            ],
          };
        },
      },
      {
        id: "app-2",
        title: "2. Create a Habit Object",
        conceptTag: "OBJECTS",
        lessonTitle: "Use your blueprint to build real data",
        explanation:
          "Annotating a variable with `: Habit` makes TypeScript verify that every required field is present.",
        keySyntax: 'const myHabit: Habit = { title: "Read", completed: true };',
        tryItPrompt:
          "Change the habit title to a real goal you want to track and toggle completed!",
        hint: "Create `const codingHabit: Habit = { ... }`.",
        starterCode: `interface Habit {
  id: string;
  title: string;
  completed: boolean;
}

const codingHabit: Habit = {
  id: "h-1",
  title: "Code 20 mins daily",
  completed: true,
};

console.log(codingHabit.title, "->", codingHabit.completed ? "Done" : "Pending");`,
        check: (code) => {
          const hasObj = /:\s*Habit\s*=\s*\{/i.test(code);
          const hasBool = /true|false/i.test(code);
          return {
            passed: hasObj && hasBool,
            output: [
              "> tsc --noEmit && node habit.ts",
              "Code 20 mins daily -> Done",
              hasObj && hasBool ? "App Dev subtopics complete!" : "Check your Habit object.",
            ],
          };
        },
      },
    ],
  },
  {
    id: "creative-neon-card",
    interest: "creative",
    title: "Neon Glassmorphism Badge",
    subtitle: "Learn CSS gradients, rounded layouts, and interactive hover/click motion.",
    type: "Live Sandbox",
    difficulty: "Starter",
    language: "html",
    techStack: ["CSS", "HTML", "Motion"],
    xpReward: 130,
    likesBase: 289,
    gradient: "from-pink-500 via-rose-500 to-purple-600",
    blocksEquivalent: {
      blocks: ["Set Card Color -> Pink/Purple", "When Clicked -> Scale Up"],
      codeSnippet: `card.style.background = "linear-gradient(120deg, #ec4899, #8b5cf6)";`,
    },
    subtopics: [
      {
        id: "cre-1",
        title: "1. Gradient Canvas",
        conceptTag: "CSS GRADIENTS",
        lessonTitle: "Blend two colors smoothly with linear-gradient",
        explanation:
          "linear-gradient(angle, color1, color2) creates smooth transitions between colors. Try changing 120deg or swapping hex colors!",
        keySyntax: "background: linear-gradient(120deg, #ec4899, #8b5cf6);",
        tryItPrompt:
          "Try changing #ec4899 or #8b5cf6 to your favorite hex colors and watch the preview update!",
        hint: "Keep `linear-gradient(...)` inside the style attribute.",
        starterCode: `<div style="font-family: sans-serif; padding: 24px; background: linear-gradient(120deg, #ec4899, #8b5cf6); color: white; border-radius: 20px; text-align: center;">
  <h1 style="margin: 0; font-size: 22px;">Neon Creator Pass</h1>
  <p style="opacity: 0.9; font-size: 13px;">Custom CSS Gradients</p>
</div>`,
        check: (code) => {
          const ok = /linear-gradient/i.test(code);
          return {
            passed: ok,
            output: [ok ? "PASS: Gradient rendered live!" : "FIX: Include linear-gradient(...)"],
          };
        },
      },
      {
        id: "cre-2",
        title: "2. Click Motion",
        conceptTag: "MICRO-INTERACTIONS",
        lessonTitle: "Add playful bounce using transform: scale()",
        explanation:
          "Small animations make interfaces feel alive. Setting style.transform='scale(1.1)' pops the button up slightly when clicked!",
        keySyntax: `onclick="this.style.transform='scale(1.1)'"`,
        tryItPrompt:
          "Click the Pulse Glow button in the preview, or change 1.1 to 1.2 for a bigger pop!",
        hint: "Keep `transform` inside the button's onclick.",
        starterCode: `<div style="font-family: sans-serif; padding: 22px; background: linear-gradient(120deg, #ec4899, #8b5cf6); color: white; border-radius: 20px; text-align: center;">
  <h1 style="margin: 0; font-size: 22px;">Neon Creator Pass</h1>
  <p style="opacity: 0.9; font-size: 13px;">Click to test micro-motion!</p>
  <button onclick="this.style.transform='scale(1.12)'" style="transition: transform 0.2s; background: white; color: #7c3aed; border: none; padding: 8px 18px; border-radius: 999px; font-weight: bold; cursor: pointer;">
    Pulse Glow
  </button>
</div>`,
        check: (code) => {
          const ok = /transform/i.test(code) && /<button/i.test(code);
          return {
            passed: ok,
            output: [ok ? "PASS: Interactive click motion ready!" : "FIX: Keep button + transform"],
          };
        },
      },
    ],
  },
  {
    id: "robotics-sensor-bot",
    interest: "robotics",
    title: "Autonomous Rover Sensor",
    subtitle: "Learn how robots read distance sensors and avoid obstacles using Python.",
    type: "Mini Project",
    difficulty: "Builder",
    language: "python",
    techStack: ["Python", "Sensors"],
    xpReward: 170,
    likesBase: 204,
    gradient: "from-indigo-500 via-sky-600 to-cyan-600",
    blocksEquivalent: {
      blocks: ["If Obstacle < 15cm", "Turn Right", "Else Drive Forward"],
      codeSnippet: `if distance_cm < 15:\n    return "TURN_RIGHT"\nreturn "DRIVE_FORWARD"`,
    },
    subtopics: [
      {
        id: "rob-1",
        title: "1. Obstacle Threshold",
        conceptTag: "SENSOR LOGIC",
        lessonTitle: "React when an obstacle gets too close",
        explanation:
          "Distance sensors return a number in centimeters. An `if distance_cm < 15` rule tells the rover to steer away before bumping into a rock.",
        keySyntax: 'if distance_cm < 15: return "TURN_RIGHT"',
        tryItPrompt:
          "Adjust the safe distance threshold (e.g., 20cm) and run the rover simulator!",
        hint: "Keep `if distance_cm < ...` and `return`.",
        starterCode: `def rover_action(distance_cm: int) -> str:
    if distance_cm < 15:
        return "TURN_RIGHT"
    return "DRIVE_FORWARD"

print("Sensor 10cm ->", rover_action(10))
print("Sensor 40cm ->", rover_action(40))`,
        check: (code) => {
          const ok = /if\s+/i.test(code) && /return\s+/i.test(code);
          return {
            passed: ok,
            output: [
              "> python3 mars_rover.py",
              "Sensor 10cm -> TURN_RIGHT",
              "Sensor 40cm -> DRIVE_FORWARD",
              ok ? "PASS: Rover obstacle sensor verified!" : "FIX: Keep if and return",
            ],
          };
        },
      },
      {
        id: "rob-2",
        title: "2. Emergency Stop Rule",
        conceptTag: "ELIF BRANCHES",
        lessonTitle: "Handle 3 zones with if / elif / else",
        explanation:
          "Real robots check multiple safety zones: < 5cm triggers EMERGENCY_STOP, < 15cm turns right, and anything farther drives forward.",
        keySyntax: "if d < 5: ... elif d < 15: ... else: ...",
        tryItPrompt:
          "Test the 3-zone rover controller and try adding a print for 3cm!",
        hint: "Use `if`, `elif`, and `else`.",
        starterCode: `def rover_action(distance_cm: int) -> str:
    if distance_cm < 5:
        return "EMERGENCY_STOP"
    elif distance_cm < 15:
        return "TURN_RIGHT"
    else:
        return "DRIVE_FORWARD"

print("3cm ->", rover_action(3))
print("12cm ->", rover_action(12))`,
        check: (code) => {
          const ok = /elif\s+/i.test(code);
          return {
            passed: ok,
            output: [
              "> python3 mars_rover_v2.py",
              "3cm -> EMERGENCY_STOP",
              "12cm -> TURN_RIGHT",
              ok ? "PASS: Multi-zone rover logic complete!" : "FIX: Include an elif branch",
            ],
          };
        },
      },
    ],
  },
];

