# Mission GATE-2027 — ECE Control Deck

A "mission control" themed progress tracker for GATE 2027 (Electronics & Communication Engineering) preparation. Built as a single static site — no build step, no backend, no dependencies beyond Google Fonts.

## What's inside

- **Control Deck** — hero dashboard with a circular Mission Progress Gauge (syllabus coverage), today's target, streak counter, 7-day telemetry chart, current flight phase, and a rotating advisory tip.
- **Subjects** — all 10 GATE ECE subjects with per-subject progress bars and exam weightage. Click a card to log 10 questions against it.
- **Flight Plan** — the full 4-phase, 40-week strategy with daily question/hour targets per phase and what to focus on.
- **Daily Log** — full history of everything you've logged, most recent first.
- **Commendations** — 15 achievement badges that auto-unlock on milestones (streaks, question totals, hours, phase progression, subject mastery).
- **Instruments** — a Pomodoro focus timer (15/25/50 min presets) and a study goal setter that back-calculates a daily question pace from your exam date and a weekly goal.
- **Quick Reference** — a searchable formula sheet, organized by subject.
- **Anomaly Log** — a doubt/mistake tracker with open/resolved filtering.

Other features: dark/light theme toggle, optional sound effects (synthesized, no audio files needed), one-click JSON export of all your data, and a fully responsive layout (collapsible sidebar on mobile).

## How your data is stored

Everything is saved to **your browser's `localStorage`** — nothing is sent to a server. That means:

- Your data stays on the device/browser you used to log it. It won't sync across devices.
- Clearing browser data/cache for this site will erase your progress.
- Use the **export button** (⇩ icon, bottom-left) regularly to download a JSON backup — especially before clearing browser data or switching devices.

### Resetting data

- **One subject** — on the Subjects view, click the small ↺ icon on that subject's card.
- **All subjects** — click "↺ reset all subjects" at the top of the Subjects view. Your daily log history and streak are untouched by either of these.
- **Everything** — go to Instruments → Danger Zone → **Full Mission Reset**. This wipes logs, badges, subjects, notes, and settings entirely and can't be undone. It asks you to type `RESET` to confirm, so it's not a one-click accident. Export a backup first if you might want the data later.

## The strategy baked in

The Flight Plan assumes roughly a 40-week runway:

| Phase | Weeks | Focus | Daily target |
|---|---|---|---|
| 1 — Foundation & Math Core | 1–8 | Engineering Maths, Signals & Systems, Networks fundamentals | 30 Qs / 3h |
| 2 — Core Subject Build | 9–20 | All remaining core subjects, start PYQs | 50 Qs / 4h |
| 3 — Intensive Practice | 21–32 | Full PYQ papers, weekly mocks, weak-area fixes | 70 Qs / 5h |
| 4 — Revision Sprint | 33–40 | 2–3 mocks/week, formula revision, speed | 90 Qs / 6h |

The app automatically advances your phase based on how many distinct days you've logged — no manual switching needed. You can override your exam date and set a custom weekly question goal in **Instruments → Study Goal Setter**.

## Running it locally

No build step required. Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Hosting it for free on GitHub Pages

See [HOSTING.md](HOSTING.md) for a full step-by-step guide.

## File structure

```
gate2027/
├── index.html      # all markup, every view
├── style.css        # mission control design system
├── app.js           # data (subjects/phases/formulas/badges) + app logic
├── README.md
└── HOSTING.md
```

## Customizing

- **Exam date / goals** — set in-app under Instruments, no code editing needed.
- **Strategy targets, subjects, formulas, badges** — all defined as plain data objects at the top of `app.js` (the `PHASES`, `SUBJECTS`, `SUBJECT_TARGETS`, `FORMULAS`, and `BADGES` constants). Edit those arrays directly to change targets, add subjects, or add badges — the rest of the app reads from them automatically.
