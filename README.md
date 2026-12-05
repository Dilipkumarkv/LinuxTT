# LinuxLab 25CS41I — Interactive Linux Administration Study PWA

An offline-first Progressive Web App for studying **Linux Administration (course 25CS41I,
Semester 4, Diploma CSE — Dept. of Technical Education, Karnataka)**. It combines a
13-week curriculum, a simulated Linux terminal ("virtual shell"), quizzes, exam model
papers, troubleshooting scenarios, badges and progress tracking — all in the browser,
with optional **English ↔ Kannada** bilingual explanations.

## Features

- **Syllabus** — 13 weekly modules + a CIE 50-mark capstone, mapped to course outcomes
  CO-01…CO-05, each with concept notes, key commands and quick-run chips.
- **Visual Brief** — a ~10-minute visual summary per week with custom SVG diagrams
  (boot flow, filesystem, LVM/RAID, firewall, …).
- **Terminal Lab** — an in-browser simulated Linux shell (`src/engine/linuxShell.ts`)
  with ~100 commands (files, permissions/ACLs, users & groups, processes, cron/at,
  memory/disk/LVM/RAID, packages, networking, firewall, SSH, services, backups…),
  supporting `&&`, `|`, `>`/`>>`, background jobs, `sudo`, Tab autocomplete and
  command history. Guided lab tasks are verified automatically against the simulated
  system state, plus 14 "Break & Fix" incident scenarios to diagnose and repair.
- **Cheat Sheet** — 50+ commands grouped by topic, with "try it in the lab" shortcuts.
- **Model Papers & Quizzes** — 39 quiz questions (MCQ + command entry) and 13 weekly
  model papers (theory + 50-mark practice) grouped by CIE-1…CIE-4.
- **Progress** — tasks completed, incidents solved, quiz best scores and badges
  (20 badges incl. weekly mastery and a full-syllabus "Linux Legend"), a 6-step skill
  milestone map, all persisted in `localStorage`.
- **PWA** — installable, works offline (service worker + runtime font caching),
  offline indicator, responsive mobile bottom-nav layout.
- **Kannada bridge** — per-week Kannada summaries, analogies and exam tips, a jargon
  glossary, and an error coach that explains mistakes (e.g. Windows `dir` → `ls`) in
  both English and Kannada.

The official syllabus PDF is bundled at [`public/assets/syllabus-25cs41i.pdf`](public/assets/syllabus-25cs41i.pdf).

## Tech stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · vite-plugin-pwa (Workbox) ·
lucide-react · motion · Vitest

## Run locally

**Prerequisites:** Node.js 20+

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (+ PWA service worker) into dist/
npm run preview    # preview the production build
npm run lint       # type-check with tsc --noEmit
npm test           # run the shell-engine unit tests (vitest)
npm run clean      # remove dist/
```

No API keys or backend are required — everything runs client-side.

## Project structure

```
├── index.html                  # entry, fonts, PWA meta tags
├── public/                     # static assets: icons, syllabus PDF
├── src/
│   ├── App.tsx                 # tab navigation & wiring
│   ├── types.ts                # ShellState, WeekModule, QuizQuestion, StudentProgress, …
│   ├── components/             # Header, CurriculumView, VisualBriefView, TerminalLabView,
│   │                           # CheatSheetView, QuizView, ProgressView, BadgeSystem, …
│   ├── data/                   # curriculum, quizzes, model papers, break-fix, badges,
│   │                           # kannada bridge, visual briefs, terminal themes
│   ├── engine/
│   │   ├── linuxShell.ts       # simulated shell: filesystem + ~100 commands + dispatcher
│   │   ├── modules/            # modular engine pieces (fs, user manager, command registry)
│   │   └── __tests__/          # vitest unit tests
│   ├── hooks/                  # useProgress, useLanguageMode, usePWAInstall, useOnlineStatus
│   └── utils/                  # errorCoach (bilingual), terminalHighlighter
└── vite.config.ts              # Vite + PWA manifest + vitest config
```

## License

[MIT](LICENSE) © 2026 Dilipkumarkv
