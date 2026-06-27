/* ============================================================
   MISSION GATE-2027 — Control Deck Logic
   ============================================================ */

(() => {
"use strict";

/* ============================================================
   STATIC DATA — Strategy, Subjects, Formulas, Badges, Quotes
   ============================================================ */

// GATE exam date — first Saturday of GATE 2027 testing window (typically early Feb).
// Stored as a sensible default; user can override in Instruments > Goal Setter.
const DEFAULT_EXAM_DATE = "2027-02-07";

const PHASES = [
  {
    id: 1,
    name: "Foundation & Math Core",
    weeks: "Weeks 1–8",
    dailyQuestions: 30,
    dailyHours: 3,
    desc: "Lock down Engineering Mathematics and the two heaviest-weight subjects from day one. No shortcuts on fundamentals here — everything downstream depends on this.",
    focus: [
      "Engineering Mathematics: Linear Algebra, Calculus, Differential Equations, Probability",
      "Signals & Systems: LTI systems, Fourier series/transform, sampling",
      "Networks: Basic laws, theorems, transient analysis",
      "Build one formula card per topic as you go — feeds the Quick Reference sheet"
    ]
  },
  {
    id: 2,
    name: "Core Subject Build",
    weeks: "Weeks 9–20",
    dailyQuestions: 50,
    dailyHours: 4,
    desc: "Cover every remaining core subject at least once. This is the longest, heaviest phase — pace matters more than speed right now.",
    focus: [
      "Electronic Devices, Analog Circuits, Digital Circuits",
      "Control Systems, Electromagnetics, Communications",
      "General Aptitude — little and often, not in one block",
      "Start solving previous-year questions (PYQs) topic-wise as each topic closes"
    ]
  },
  {
    id: 3,
    name: "Intensive Practice",
    weeks: "Weeks 21–32",
    dailyQuestions: 70,
    dailyHours: 5,
    desc: "Shift from learning to drilling. Full-length PYQ papers, timed sectional tests, and a hard look at where marks are actually being lost.",
    focus: [
      "Full PYQ papers (last 10–15 years) under timed conditions",
      "Subject-wise weak-area audit every 2 weeks — fix, don't avoid",
      "Start one full mock test per week",
      "Revise formula sheet daily for 15 minutes, not just before tests"
    ]
  },
  {
    id: 4,
    name: "Revision Sprint",
    weeks: "Weeks 33–40",
    dailyQuestions: 90,
    dailyHours: 6,
    desc: "Final approach. Mocks, speed, and error elimination. No new topics — only sharpening what's already there.",
    focus: [
      "2–3 full mock tests per week, analyzed in full the same day",
      "Formula sheet revision twice daily",
      "Target sub-1.2 min average per question on numerical-heavy sections",
      "Sleep and recovery matter as much as study now — protect both"
    ]
  }
];

const SUBJECTS = [
  { id: "maths",     name: "Engineering Mathematics", weight: "~13%" },
  { id: "networks",  name: "Networks",                weight: "~8%"  },
  { id: "devices",   name: "Electronic Devices",       weight: "~7%"  },
  { id: "analog",    name: "Analog Circuits",          weight: "~10%" },
  { id: "digital",   name: "Digital Circuits",         weight: "~9%"  },
  { id: "signals",   name: "Signals & Systems",        weight: "~9%"  },
  { id: "control",   name: "Control Systems",          weight: "~7%"  },
  { id: "comm",      name: "Communications",           weight: "~8%"  },
  { id: "emt",       name: "Electromagnetics",         weight: "~7%"  },
  { id: "aptitude",  name: "General Aptitude",         weight: "~15%" }
];

// Target question count per subject across the whole prep (rough, weight-informed)
const SUBJECT_TARGETS = {
  maths: 350, networks: 220, devices: 200, analog: 280, digital: 250,
  signals: 250, control: 200, comm: 220, emt: 200, aptitude: 300
};

const FORMULAS = {
  maths: [
    ["Eigenvalues", "det(A − λI) = 0"],
    ["Laplace transform", "F(s) = ∫₀^∞ f(t) e^(−st) dt"],
    ["Mean (continuous RV)", "E[X] = ∫ x·f(x) dx"],
    ["Variance", "Var(X) = E[X²] − (E[X])²"],
    ["Newton-Raphson", "xₙ₊₁ = xₙ − f(xₙ)/f'(xₙ)"]
  ],
  networks: [
    ["Thevenin equivalent", "V_th = open-circuit V, R_th = V_th / I_sc"],
    ["Norton equivalent", "I_N = short-circuit I, R_N = R_th"],
    ["Resonant frequency", "f₀ = 1 / (2π√(LC))"],
    ["Quality factor (series RLC)", "Q = (1/R)·√(L/C)"],
    ["Two-port Z-parameters", "V1 = Z11·I1 + Z12·I2"]
  ],
  devices: [
    ["Diode current", "I = I₀(e^(V/ηV_T) − 1)"],
    ["BJT current gain", "β = I_C / I_B,  α = I_C / I_E"],
    ["MOSFET saturation current", "I_D = (k_n/2)(V_GS − V_th)²"],
    ["Einstein relation", "D/μ = kT/q"],
    ["Depletion width (p-n junction)", "W ∝ √(V_bi + V_R)"]
  ],
  analog: [
    ["Op-amp non-inverting gain", "A_v = 1 + R₂/R₁"],
    ["Op-amp inverting gain", "A_v = −R₂/R₁"],
    ["BJT amplifier gain (CE)", "A_v ≈ −g_m·R_C"],
    ["Bandwidth (single pole)", "BW = 1 / (2πRC)"],
    ["Gain-bandwidth product", "GBW = A_v × f_3dB"]
  ],
  digital: [
    ["Number of states", "2ⁿ for n flip-flops"],
    ["K-map: max groupable", "Group sizes are powers of 2"],
    ["Propagation delay (ripple counter)", "t_p = n × t_pd(single FF)"],
    ["Excess-3 code", "BCD + 0011"],
    ["Setup/Hold violation", "T_clk ≥ t_pd + t_setup"]
  ],
  signals: [
    ["Fourier transform", "X(f) = ∫ x(t) e^(−j2πft) dt"],
    ["Convolution", "y(t) = x(t) * h(t) = ∫ x(τ)h(t−τ)dτ"],
    ["Nyquist rate", "f_s ≥ 2f_max"],
    ["Z-transform", "X(z) = Σ x[n] z^(−n)"],
    ["Parseval's theorem", "Σ|x[n]|² = (1/2π)∫|X(e^jω)|² dω"]
  ],
  control: [
    ["Transfer function", "G(s) = Y(s)/X(s)"],
    ["Characteristic equation", "1 + G(s)H(s) = 0"],
    ["Routh-Hurwitz stability", "All elements of first column same sign"],
    ["Steady-state error (unit step)", "e_ss = 1/(1 + K_p)"],
    ["Phase margin", "PM = 180° + ∠G(jω_gc)"]
  ],
  comm: [
    ["AM modulation index", "m = (V_max − V_min)/(V_max + V_min)"],
    ["FM bandwidth (Carson's rule)", "BW = 2(Δf + f_m)"],
    ["Shannon capacity", "C = B·log₂(1 + S/N)"],
    ["SNR (dB)", "SNR_dB = 10·log₁₀(S/N)"],
    ["Sampling theorem", "f_s ≥ 2B"]
  ],
  emt: [
    ["Gauss's law", "∮E·dA = Q_enc/ε₀"],
    ["Poynting vector", "S = E × H"],
    ["Characteristic impedance (free space)", "η₀ = √(μ₀/ε₀) ≈ 377Ω"],
    ["Skin depth", "δ = √(2/(ωμσ))"],
    ["Transmission line input impedance", "Z_in = Z₀(Z_L+jZ₀tanβl)/(Z₀+jZ_L tanβl)"]
  ],
  aptitude: [
    ["Simple interest", "SI = PRT/100"],
    ["Compound interest", "A = P(1+R/100)ⁿ"],
    ["Permutations", "ⁿPᵣ = n!/(n−r)!"],
    ["Combinations", "ⁿCᵣ = n!/(r!(n−r)!)"],
    ["Speed-distance-time", "Speed = Distance/Time"]
  ]
};

const BADGES = [
  { id: "first_log",      icon: "🚀", name: "First Ignition",      desc: "Log your first day of study.",            check: s => s.totalDays >= 1 },
  { id: "streak_3",       icon: "🔥", name: "Sustained Burn",       desc: "Reach a 3-day streak.",                   check: s => s.streak >= 3 },
  { id: "streak_7",       icon: "🛰️", name: "Stable Orbit",        desc: "Reach a 7-day streak.",                   check: s => s.streak >= 7 },
  { id: "streak_14",      icon: "🌕", name: "Lunar Cycle",          desc: "Reach a 14-day streak.",                  check: s => s.streak >= 14 },
  { id: "streak_30",      icon: "☀️", name: "Solar Veteran",       desc: "Reach a 30-day streak.",                  check: s => s.streak >= 30 },
  { id: "q_100",          icon: "💯", name: "Century Mark",         desc: "Solve 100 total questions.",              check: s => s.totalQuestions >= 100 },
  { id: "q_500",          icon: "⭐", name: "Half-K Club",          desc: "Solve 500 total questions.",              check: s => s.totalQuestions >= 500 },
  { id: "q_1000",         icon: "🌟", name: "Thousand-Question Marksman", desc: "Solve 1000 total questions.",        check: s => s.totalQuestions >= 1000 },
  { id: "q_2500",         icon: "💫", name: "Deep Space Marksman",  desc: "Solve 2500 total questions.",             check: s => s.totalQuestions >= 2500 },
  { id: "hours_50",       icon: "⏱️", name: "Fifty-Hour Flight",   desc: "Log 50 total study hours.",               check: s => s.totalHours >= 50 },
  { id: "hours_200",      icon: "🛸", name: "Long-Haul Pilot",      desc: "Log 200 total study hours.",              check: s => s.totalHours >= 200 },
  { id: "all_subjects",   icon: "🗺️", name: "Full System Sweep",   desc: "Log progress in all 10 subjects.",        check: s => s.subjectsTouched >= 10 },
  { id: "subject_master", icon: "🎯", name: "Subsystem Mastery",    desc: "Hit 100% target in any one subject.",     check: s => s.anySubjectComplete },
  { id: "phase_2",        icon: "🪐", name: "Second Stage Separation", desc: "Advance into Phase 2.",                check: s => s.phase >= 2 },
  { id: "phase_4",        icon: "🌌", name: "Final Approach",       desc: "Advance into Phase 4 — the home stretch.", check: s => s.phase >= 4 }
];

const QUOTES = [
  "Every solved question is a meter gained. Hold the trajectory.",
  "Consistency is thrust. Intensity is just noise without it.",
  "You don't need a perfect day. You need today logged.",
  "Small daily targets compound into orbital escape velocity.",
  "The mock test doesn't lie. Let it tell you where to fix.",
  "T-minus is just a number until you stop checking it. Keep checking it.",
  "Mistakes logged today are marks saved in February.",
  "No new fuel today — just better burn efficiency. Revise.",
  "The syllabus is finite. Your attempts at it don't have to feel that way.",
  "Mission control doesn't panic at a missed day. It recalibrates and continues."
];

const ADVISORIES = [
  "Your weakest subject deserves your freshest hour, not your last one.",
  "If you've skipped Aptitude for a week, it's quietly costing you ~15% of the paper.",
  "Two short revision passes beat one long cram. Split your formula review.",
  "Stuck on a topic for 3+ days? Log it in the Anomaly tracker and move on — return after a mock exposes whether it's worth the time.",
  "Timed practice from week one of Phase 3 onward. Untimed practice builds false confidence.",
  "Review every mock the same day you take it, while the mistakes are still fresh.",
  "GATE rewards accuracy under time pressure more than raw topic depth. Practice accordingly.",
  "A 30-minute Pomodoro with zero distractions beats 90 distracted minutes.",
  "Re-derive formulas you've memorized at least once. It catches gaps flashcards hide.",
  "Sleep debt shows up as careless errors in numericals — not as obvious fatigue."
];

window.__GATE_DATA__ = { DEFAULT_EXAM_DATE, PHASES, SUBJECTS, SUBJECT_TARGETS, FORMULAS, BADGES, QUOTES, ADVISORIES };

})();

(() => {
"use strict";

const { DEFAULT_EXAM_DATE, PHASES, SUBJECTS, SUBJECT_TARGETS, FORMULAS, BADGES, QUOTES, ADVISORIES } = window.__GATE_DATA__;

const STORAGE_KEY = "gate2027_mission_state_v1";

/* ============================================================
   STATE
   ============================================================ */

function defaultState() {
  return {
    callsign: "CANDIDATE-01",
    examDate: DEFAULT_EXAM_DATE,
    weeklyQuestionGoal: null,
    logs: [],                  // [{date:"YYYY-MM-DD", questions, hours, subject}]
    subjectProgress: {},       // {subjectId: questionsSolved}
    unlockedBadges: [],        // [badgeId]
    notes: [],                 // [{id, subject, text, resolved, ts}]
    pomodoroSessionsToday: { date: null, count: 0 },
    theme: "dark",
    soundOn: false
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed);
  } catch (e) {
    console.warn("Mission state failed to load, reinitializing.", e);
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Mission state failed to save.", e);
    showToast("Storage full or unavailable — progress may not save.");
  }
}

/* ============================================================
   DERIVED STATS
   ============================================================ */

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function computeStreak() {
  if (state.logs.length === 0) return 0;
  const dates = new Set(state.logs.map(l => l.date));
  let streak = 0;
  let cursor = new Date();
  // if today has no log yet, streak counts back from yesterday
  if (!dates.has(todayStr())) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const ds = cursor.toISOString().slice(0, 10);
    if (dates.has(ds)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return streak;
}

function totalQuestions() {
  return state.logs.reduce((sum, l) => sum + (l.questions || 0), 0);
}

function totalHours() {
  return state.logs.reduce((sum, l) => sum + (l.hours || 0), 0);
}

function totalDays() {
  return new Set(state.logs.map(l => l.date)).size;
}

function syllabusCoveragePct() {
  const totalTarget = Object.values(SUBJECT_TARGETS).reduce((a, b) => a + b, 0);
  const totalDone = SUBJECTS.reduce((sum, s) => sum + Math.min(state.subjectProgress[s.id] || 0, SUBJECT_TARGETS[s.id]), 0);
  return Math.min(100, Math.round((totalDone / totalTarget) * 100));
}

function currentPhase() {
  const days = totalDays();
  // Cumulative day thresholds based on each phase's week span (7 days/week)
  const thresholds = [0, 56, 140, 224, 280]; // start days for phases 1-4, plus end
  if (days < thresholds[1]) return PHASES[0];
  if (days < thresholds[2]) return PHASES[1];
  if (days < thresholds[3]) return PHASES[2];
  return PHASES[3];
}

function daysUntilExam() {
  const exam = new Date(state.examDate + "T00:00:00");
  const now = new Date();
  now.setHours(0,0,0,0);
  const diff = Math.ceil((exam - now) / (1000 * 60 * 60 * 24));
  return diff;
}

function subjectsTouchedCount() {
  return Object.keys(state.subjectProgress).filter(k => (state.subjectProgress[k] || 0) > 0).length;
}

function anySubjectComplete() {
  return SUBJECTS.some(s => (state.subjectProgress[s.id] || 0) >= SUBJECT_TARGETS[s.id]);
}

/* ============================================================
   BADGE ENGINE
   ============================================================ */

function checkBadges() {
  const snapshot = {
    totalDays: totalDays(),
    streak: computeStreak(),
    totalQuestions: totalQuestions(),
    totalHours: totalHours(),
    subjectsTouched: subjectsTouchedCount(),
    anySubjectComplete: anySubjectComplete(),
    phase: currentPhase().id
  };

  const newlyUnlocked = [];
  BADGES.forEach(b => {
    if (!state.unlockedBadges.includes(b.id) && b.check(snapshot)) {
      state.unlockedBadges.push(b.id);
      newlyUnlocked.push(b);
    }
  });

  if (newlyUnlocked.length > 0) {
    saveState();
    queueBadgeModals(newlyUnlocked);
  }
}

let badgeQueue = [];
function queueBadgeModals(badges) {
  badgeQueue.push(...badges);
  if (badgeQueue.length === badges.length) showNextBadgeModal();
}

function showNextBadgeModal() {
  if (badgeQueue.length === 0) return;
  const badge = badgeQueue.shift();
  document.getElementById("badge-modal-icon").textContent = badge.icon;
  document.getElementById("badge-modal-title").textContent = badge.name;
  document.getElementById("badge-modal-desc").textContent = badge.desc;
  document.getElementById("badge-modal-overlay").classList.add("show");
  playSound("unlock");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("badge-modal-close").addEventListener("click", () => {
    document.getElementById("badge-modal-overlay").classList.remove("show");
    setTimeout(showNextBadgeModal, 250);
  });
});

/* ============================================================
   TOAST + SOUND
   ============================================================ */

function showToast(msg) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function playSound(kind) {
  if (!state.soundOn) return;
  // Lightweight synthesized beeps via WebAudio — no external asset dependency.
  try {
    const ctx = window.__audioCtx || (window.__audioCtx = new (window.AudioContext || window.webkitAudioContext)());
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    const freqMap = { click: 440, success: 660, unlock: 880 };
    o.frequency.value = freqMap[kind] || 440;
    o.type = "sine";
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (kind === "unlock" ? 0.5 : 0.15));
    o.start();
    o.stop(ctx.currentTime + (kind === "unlock" ? 0.5 : 0.15));
  } catch (e) { /* audio not available, ignore silently */ }
}


/* ============================================================
   RENDER: CONTROL DECK (Hero)
   ============================================================ */

function renderDeck() {
  const pct = syllabusCoveragePct();
  const circumference = 2 * Math.PI * 100; // r=100
  const offset = circumference - (pct / 100) * circumference;
  document.getElementById("gauge-fill").style.strokeDasharray = circumference;
  document.getElementById("gauge-fill").style.strokeDashoffset = offset;
  document.getElementById("gauge-pct").textContent = pct + "%";
  document.getElementById("total-questions").textContent = totalQuestions();
  document.getElementById("total-hours").textContent = Math.round(totalHours() * 10) / 10;

  document.getElementById("streak-count").textContent = computeStreak();

  const phase = currentPhase();
  document.getElementById("current-phase-num").textContent = phase.id;
  document.getElementById("today-target-questions").textContent = phase.dailyQuestions;
  document.getElementById("today-target-hours").textContent = phase.dailyHours;

  const tMinus = daysUntilExam();
  document.getElementById("t-minus-days").textContent = tMinus >= 0 ? tMinus : "0";

  renderPhaseRail();
  renderWeekChart();
  renderSubjectSelect();

  const today = state.logs.find(l => l.date === todayStr());
  const statusEl = document.getElementById("today-status");
  if (today) {
    statusEl.textContent = `✓ Logged today: ${today.questions} questions, ${today.hours}h.`;
  } else {
    statusEl.textContent = "No entry yet today — log your run to keep the streak alive.";
  }
}

function renderPhaseRail() {
  const rail = document.getElementById("phase-rail");
  const current = currentPhase();
  rail.innerHTML = PHASES.map(p => {
    const cls = p.id === current.id ? "is-current" : (p.id < current.id ? "is-done" : "");
    const statusLabel = p.id === current.id ? "ACTIVE" : (p.id < current.id ? "COMPLETE" : "");
    return `<div class="phase-chip ${cls}">
      ${statusLabel ? `<div class="phase-chip-status">${statusLabel}</div>` : ""}
      <div class="phase-chip-num">PHASE ${p.id}</div>
      <div class="phase-chip-name">${p.name}</div>
      <div class="phase-chip-target">${p.dailyQuestions} Qs/day · ${p.dailyHours}h/day</div>
    </div>`;
  }).join("");
}

function renderWeekChart() {
  const chart = document.getElementById("week-chart");
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const maxQ = Math.max(1, ...days.map(d => {
    const log = state.logs.find(l => l.date === d);
    return log ? log.questions : 0;
  }));

  chart.innerHTML = days.map(d => {
    const log = state.logs.find(l => l.date === d);
    const q = log ? log.questions : 0;
    const heightPct = Math.max(2, (q / maxQ) * 100);
    const label = new Date(d + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" });
    return `<div class="week-bar-col">
      <span class="week-bar-val">${q || ""}</span>
      <div class="week-bar ${q > 0 ? "has-data" : ""}" style="height:${heightPct}%"></div>
      <span class="week-bar-label">${label}</span>
    </div>`;
  }).join("");
}

function renderSubjectSelect() {
  const sel = document.getElementById("input-subject");
  if (sel.options.length === 0) {
    sel.innerHTML = SUBJECTS.map(s => `<option value="${s.id}">${s.name}</option>`).join("");
  }
  const noteSel = document.getElementById("note-subject");
  if (noteSel.options.length === 0) {
    noteSel.innerHTML = SUBJECTS.map(s => `<option value="${s.id}">${s.name}</option>`).join("");
  }
}

function rotateQuote() {
  const idx = Math.floor(Math.random() * QUOTES.length);
  document.getElementById("mission-quote").textContent = QUOTES[idx];
}

function rotateAdvisory() {
  const idx = Math.floor(Math.random() * ADVISORIES.length);
  document.getElementById("ai-tip").textContent = ADVISORIES[idx];
}

/* ============================================================
   RENDER: SUBJECTS
   ============================================================ */

function renderSubjects() {
  const grid = document.getElementById("subjects-grid");
  grid.innerHTML = SUBJECTS.map(s => {
    const done = state.subjectProgress[s.id] || 0;
    const target = SUBJECT_TARGETS[s.id];
    const pct = Math.min(100, Math.round((done / target) * 100));
    return `<div class="subject-card" data-subject="${s.id}">
      <div class="subject-card-top">
        <div class="subject-name">${s.name}</div>
        <div class="subject-weight">${s.weight}</div>
      </div>
      <div class="subject-bar-track"><div class="subject-bar-fill" style="width:${pct}%"></div></div>
      <div class="subject-meta">
        <span class="subject-questions">${done} / ${target} Qs</span>
        <span>${pct}%</span>
      </div>
      <div class="subject-card-footer">
        <div class="subject-tap-hint">+ click to log 10 questions</div>
        <button class="subject-reset-btn" data-subject-reset="${s.id}" title="Reset this subject's progress" aria-label="Reset ${s.name} progress">↺</button>
      </div>
    </div>`;
  }).join("");

  grid.querySelectorAll(".subject-card").forEach(card => {
    card.addEventListener("click", () => {
      const id = card.dataset.subject;
      state.subjectProgress[id] = (state.subjectProgress[id] || 0) + 10;
      saveState();
      renderSubjects();
      checkBadges();
      playSound("click");
      showToast(`+10 questions logged for ${SUBJECTS.find(s => s.id === id).name}.`);
    });
  });

  grid.querySelectorAll("[data-subject-reset]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation(); // don't also trigger the card's +10 click
      const id = btn.dataset.subjectReset;
      const subjectName = SUBJECTS.find(s => s.id === id).name;
      const current = state.subjectProgress[id] || 0;
      if (current === 0) {
        showToast(`${subjectName} is already at 0.`);
        return;
      }
      const confirmed = window.confirm(`Reset ${subjectName} progress back to 0 questions?\n\nThis only affects the Subject Systems tracker and gauge — your daily log history and streak are untouched.`);
      if (!confirmed) return;
      state.subjectProgress[id] = 0;
      saveState();
      renderSubjects();
      renderDeck(); // gauge and total-questions stat depend on subject progress
      showToast(`${subjectName} progress reset to 0.`);
    });
  });
}

document.getElementById("reset-all-subjects-btn").addEventListener("click", () => {
  const anyProgress = SUBJECTS.some(s => (state.subjectProgress[s.id] || 0) > 0);
  if (!anyProgress) {
    showToast("All subjects are already at 0.");
    return;
  }
  const confirmed = window.confirm("Reset ALL subjects back to 0 questions?\n\nThis only affects the Subject Systems tracker and gauge — your daily log history and streak are untouched.");
  if (!confirmed) return;
  SUBJECTS.forEach(s => { state.subjectProgress[s.id] = 0; });
  saveState();
  renderSubjects();
  renderDeck();
  showToast("All subject progress reset to 0.");
});

/* ============================================================
   RENDER: STRATEGY
   ============================================================ */

function renderStrategy() {
  const el = document.getElementById("strategy-content");
  const totalWeeks = 40;
  el.innerHTML = `
    <div class="strategy-overview-note">
      Built around a <b>${totalWeeks}-week runway</b> to the GATE 2027 ECE exam. Targets scale up across four phases —
      start light on volume while concepts are still forming, then ramp hard once the syllabus is covered.
      Daily targets below drive what shows on the Control Deck automatically based on how many days you've logged.
    </div>
  ` + PHASES.map(p => `
    <div class="strategy-phase">
      <div class="strategy-phase-head">
        <span class="strategy-phase-num">PHASE ${p.id}</span>
        <span class="strategy-phase-name">${p.name}</span>
        <span class="strategy-phase-weeks">${p.weeks}</span>
      </div>
      <p class="strategy-phase-desc">${p.desc}</p>
      <div class="strategy-stat-row">
        <div class="strategy-stat"><div class="strategy-stat-val">${p.dailyQuestions}</div><div class="strategy-stat-key">questions / day</div></div>
        <div class="strategy-stat"><div class="strategy-stat-val">${p.dailyHours}h</div><div class="strategy-stat-key">study / day</div></div>
      </div>
      <ul class="strategy-focus-list">${p.focus.map(f => `<li>${f}</li>`).join("")}</ul>
    </div>
  `).join("");
}

/* ============================================================
   RENDER: DAILY LOG
   ============================================================ */

function renderLog() {
  const list = document.getElementById("log-list");
  if (state.logs.length === 0) {
    list.innerHTML = `<div class="log-empty">No flight data recorded yet. Log your first day from the Control Deck.</div>`;
    return;
  }
  const sorted = [...state.logs].sort((a, b) => b.date.localeCompare(a.date));
  list.innerHTML = sorted.map(l => {
    const subj = SUBJECTS.find(s => s.id === l.subject);
    const dateLabel = new Date(l.date + "T00:00:00").toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
    return `<div class="log-entry">
      <span class="log-entry-date">${dateLabel}</span>
      <span class="log-entry-stat"><b>${l.questions}</b> questions</span>
      <span class="log-entry-stat"><b>${l.hours}</b>h studied</span>
      ${subj ? `<span class="log-entry-subject">${subj.name}</span>` : ""}
    </div>`;
  }).join("");
}

/* ============================================================
   RENDER: BADGES
   ============================================================ */

function renderBadges() {
  const grid = document.getElementById("badges-grid");
  document.getElementById("badges-earned-count").textContent = state.unlockedBadges.length;
  grid.innerHTML = BADGES.map(b => {
    const unlocked = state.unlockedBadges.includes(b.id);
    return `<div class="badge-card ${unlocked ? "unlocked" : ""}">
      <div class="badge-icon">${b.icon}</div>
      <div class="badge-name">${b.name}</div>
      <div class="badge-desc">${b.desc}</div>
      <div class="badge-status">${unlocked ? "UNLOCKED" : "LOCKED"}</div>
    </div>`;
  }).join("");
}

/* ============================================================
   RENDER: FORMULAS
   ============================================================ */

function renderFormulas(filter = "") {
  const el = document.getElementById("formulas-content");
  const f = filter.trim().toLowerCase();
  let anyVisible = false;

  const html = SUBJECTS.map(s => {
    const rows = FORMULAS[s.id] || [];
    const filteredRows = f
      ? rows.filter(([name, expr]) => name.toLowerCase().includes(f) || expr.toLowerCase().includes(f) || s.name.toLowerCase().includes(f))
      : rows;
    if (filteredRows.length === 0) return "";
    anyVisible = true;
    return `<div class="formula-subject-block">
      <div class="formula-subject-title">${s.name}</div>
      ${filteredRows.map(([name, expr]) => `<div class="formula-row"><span class="formula-name">${name}</span><span class="formula-expr">${expr}</span></div>`).join("")}
    </div>`;
  }).join("");

  el.innerHTML = anyVisible ? html : `<div class="formula-no-results">No formulas match "${filter}".</div>`;
}

/* ============================================================
   RENDER: NOTES
   ============================================================ */

let noteFilter = "all";

function renderNotes() {
  const list = document.getElementById("notes-list");
  let notes = state.notes;
  if (noteFilter === "open") notes = notes.filter(n => !n.resolved);
  if (noteFilter === "resolved") notes = notes.filter(n => n.resolved);

  if (notes.length === 0) {
    list.innerHTML = `<div class="notes-empty">No entries here. Add a doubt or mistake above.</div>`;
    return;
  }

  const sorted = [...notes].sort((a, b) => b.ts - a.ts);
  list.innerHTML = sorted.map(n => {
    const subj = SUBJECTS.find(s => s.id === n.subject);
    const dateLabel = new Date(n.ts).toLocaleDateString(undefined, { day: "2-digit", month: "short" });
    return `<div class="note-card ${n.resolved ? "resolved" : ""}" data-id="${n.id}">
      <div class="note-check" data-action="toggle">${n.resolved ? "✓" : ""}</div>
      <div class="note-body">
        <div class="note-text">${escapeHtml(n.text)}</div>
        <div class="note-meta">${subj ? subj.name : "General"} · ${dateLabel}</div>
      </div>
      <button class="note-delete" data-action="delete" title="Delete">×</button>
    </div>`;
  }).join("");

  list.querySelectorAll("[data-action='toggle']").forEach(el => {
    el.addEventListener("click", () => {
      const id = el.closest(".note-card").dataset.id;
      const note = state.notes.find(n => String(n.id) === id);
      note.resolved = !note.resolved;
      saveState();
      renderNotes();
    });
  });
  list.querySelectorAll("[data-action='delete']").forEach(el => {
    el.addEventListener("click", () => {
      const id = el.closest(".note-card").dataset.id;
      state.notes = state.notes.filter(n => String(n.id) !== id);
      saveState();
      renderNotes();
    });
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}


/* ============================================================
   NAVIGATION
   ============================================================ */

function switchView(viewName) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById("view-" + viewName).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.view === viewName));

  if (viewName === "subjects") renderSubjects();
  if (viewName === "strategy") renderStrategy();
  if (viewName === "log") renderLog();
  if (viewName === "badges") renderBadges();
  if (viewName === "formulas") renderFormulas(document.getElementById("formula-search").value);
  if (viewName === "notes") renderNotes();
  if (viewName === "deck") renderDeck();

  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("mobile-nav-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

/* ============================================================
   LOG FORM SUBMISSION
   ============================================================ */

document.getElementById("log-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const questions = parseInt(document.getElementById("input-questions").value, 10) || 0;
  const hours = parseFloat(document.getElementById("input-hours").value) || 0;
  const subject = document.getElementById("input-subject").value;

  if (questions === 0 && hours === 0) {
    showToast("Log at least some questions or hours first.");
    return;
  }

  const today = todayStr();
  const existing = state.logs.find(l => l.date === today);
  if (existing) {
    existing.questions += questions;
    existing.hours += hours;
    existing.subject = subject;
  } else {
    state.logs.push({ date: today, questions, hours, subject });
  }

  state.subjectProgress[subject] = (state.subjectProgress[subject] || 0) + questions;

  saveState();
  document.getElementById("input-questions").value = 0;
  document.getElementById("input-hours").value = 0;
  renderDeck();
  checkBadges();
  playSound("success");
  showToast(`Logged: ${questions} questions, ${hours}h. Streak: ${computeStreak()} days.`);
});

/* ============================================================
   THEME / SOUND / EXPORT
   ============================================================ */

function applyTheme() {
  if (state.theme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    document.getElementById("theme-toggle").textContent = "☀";
  } else {
    document.documentElement.removeAttribute("data-theme");
    document.getElementById("theme-toggle").textContent = "☾";
  }
}

document.getElementById("theme-toggle").addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  saveState();
  applyTheme();
});

function applySoundIcon() {
  document.getElementById("sound-toggle").style.color = state.soundOn ? "var(--signal)" : "";
}

document.getElementById("sound-toggle").addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  saveState();
  applySoundIcon();
  if (state.soundOn) playSound("click");
  showToast(state.soundOn ? "Sound effects on." : "Sound effects off.");
});

document.getElementById("export-btn").addEventListener("click", () => {
  const dataStr = JSON.stringify(state, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `gate2027-mission-data-${todayStr()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Mission data exported.");
});

document.getElementById("full-reset-btn").addEventListener("click", () => {
  const phrase = window.prompt(
    "This permanently deletes ALL mission data — every log, badge, subject, note, and setting.\n\n" +
    "Export a backup first if you might want this data later.\n\n" +
    "Type RESET (in capitals) to confirm:"
  );
  if (phrase === null) return; // user cancelled
  if (phrase.trim() !== "RESET") {
    showToast("Full reset cancelled — confirmation text didn't match.");
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  saveState();

  // Reset in-page controls that hold their own local UI state, not just `state`
  clearInterval(pomodoroState.intervalId);
  pomodoroState = { totalSeconds: 25 * 60, remaining: 25 * 60, running: false, intervalId: null };
  document.querySelectorAll(".preset-btn").forEach(b => b.classList.toggle("active", b.dataset.mins === "25"));
  document.getElementById("pomodoro-start").textContent = "START";
  document.getElementById("pomodoro-mode").textContent = "FOCUS SESSION";
  updatePomodoroDisplay();
  document.getElementById("goal-exam-date").value = state.examDate;
  document.getElementById("goal-weekly-questions").value = "";
  noteFilter = "all";
  document.querySelectorAll(".filter-chip").forEach(c => c.classList.toggle("active", c.dataset.filter === "all"));

  applyTheme();
  applySoundIcon();
  renderDeck();
  rotateQuote();
  rotateAdvisory();
  renderGoalResult();

  switchView("deck");
  showToast("Full mission reset complete. Starting fresh.");
});

document.getElementById("tip-refresh").addEventListener("click", () => {
  rotateAdvisory();
  playSound("click");
});

/* ============================================================
   POMODORO TIMER
   ============================================================ */

let pomodoroState = {
  totalSeconds: 25 * 60,
  remaining: 25 * 60,
  running: false,
  intervalId: null
};

function updatePomodoroDisplay() {
  const m = Math.floor(pomodoroState.remaining / 60).toString().padStart(2, "0");
  const s = (pomodoroState.remaining % 60).toString().padStart(2, "0");
  document.getElementById("pomodoro-display").textContent = `${m}:${s}`;
}

function tickPomodoro() {
  pomodoroState.remaining--;
  updatePomodoroDisplay();
  if (pomodoroState.remaining <= 0) {
    clearInterval(pomodoroState.intervalId);
    pomodoroState.running = false;
    document.getElementById("pomodoro-start").textContent = "START";
    document.getElementById("pomodoro-mode").textContent = "SESSION COMPLETE";
    playSound("unlock");

    const today = todayStr();
    if (state.pomodoroSessionsToday.date !== today) {
      state.pomodoroSessionsToday = { date: today, count: 0 };
    }
    state.pomodoroSessionsToday.count++;
    saveState();
    document.getElementById("pomodoro-count").textContent = state.pomodoroSessionsToday.count;
    showToast("Focus session complete. Take a short break.");
  }
}

document.getElementById("pomodoro-start").addEventListener("click", () => {
  if (pomodoroState.running) {
    clearInterval(pomodoroState.intervalId);
    pomodoroState.running = false;
    document.getElementById("pomodoro-start").textContent = "START";
    document.getElementById("pomodoro-mode").textContent = "PAUSED";
  } else {
    pomodoroState.running = true;
    document.getElementById("pomodoro-start").textContent = "PAUSE";
    document.getElementById("pomodoro-mode").textContent = "FOCUS SESSION";
    pomodoroState.intervalId = setInterval(tickPomodoro, 1000);
  }
});

document.getElementById("pomodoro-reset").addEventListener("click", () => {
  clearInterval(pomodoroState.intervalId);
  pomodoroState.running = false;
  pomodoroState.remaining = pomodoroState.totalSeconds;
  updatePomodoroDisplay();
  document.getElementById("pomodoro-start").textContent = "START";
  document.getElementById("pomodoro-mode").textContent = "FOCUS SESSION";
});

document.querySelectorAll(".preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const mins = parseInt(btn.dataset.mins, 10);
    pomodoroState.totalSeconds = mins * 60;
    pomodoroState.remaining = mins * 60;
    clearInterval(pomodoroState.intervalId);
    pomodoroState.running = false;
    document.getElementById("pomodoro-start").textContent = "START";
    document.getElementById("pomodoro-mode").textContent = "FOCUS SESSION";
    updatePomodoroDisplay();
  });
});

/* ============================================================
   GOAL SETTER
   ============================================================ */

document.getElementById("goal-save-btn").addEventListener("click", () => {
  const dateVal = document.getElementById("goal-exam-date").value;
  const weeklyGoal = parseInt(document.getElementById("goal-weekly-questions").value, 10);

  if (dateVal) state.examDate = dateVal;
  if (!isNaN(weeklyGoal) && weeklyGoal > 0) state.weeklyQuestionGoal = weeklyGoal;

  saveState();
  renderGoalResult();
  renderDeck();
  showToast("Goal saved.");
});

function renderGoalResult() {
  const el = document.getElementById("goal-result");
  const days = daysUntilExam();
  let msg = `<b>${days}</b> days remain until ${new Date(state.examDate + "T00:00:00").toLocaleDateString(undefined,{day:"2-digit",month:"long",year:"numeric"})}.`;
  if (state.weeklyQuestionGoal) {
    const perDay = Math.ceil(state.weeklyQuestionGoal / 7);
    msg += ` To hit <b>${state.weeklyQuestionGoal}</b> questions/week, aim for roughly <b>${perDay}</b> questions/day.`;
  }
  el.innerHTML = msg;
}

/* ============================================================
   NOTES FORM
   ============================================================ */

document.getElementById("note-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = document.getElementById("note-text").value.trim();
  if (!text) return;
  const subject = document.getElementById("note-subject").value;
  state.notes.push({ id: Date.now(), subject, text, resolved: false, ts: Date.now() });
  saveState();
  document.getElementById("note-text").value = "";
  renderNotes();
  playSound("click");
});

document.querySelectorAll(".filter-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    noteFilter = chip.dataset.filter;
    renderNotes();
  });
});

/* ============================================================
   FORMULA SEARCH
   ============================================================ */

document.getElementById("formula-search").addEventListener("input", (e) => {
  renderFormulas(e.target.value);
});

/* ============================================================
   INIT
   ============================================================ */

function init() {
  applyTheme();
  applySoundIcon();
  document.getElementById("callsign-display").textContent = state.callsign;
  document.getElementById("goal-exam-date").value = state.examDate;
  if (state.weeklyQuestionGoal) document.getElementById("goal-weekly-questions").value = state.weeklyQuestionGoal;

  const today = todayStr();
  if (state.pomodoroSessionsToday.date === today) {
    document.getElementById("pomodoro-count").textContent = state.pomodoroSessionsToday.count;
  } else {
    state.pomodoroSessionsToday = { date: today, count: 0 };
  }

  renderDeck();
  rotateQuote();
  rotateAdvisory();
  renderGoalResult();
  updatePomodoroDisplay();
  checkBadges();
}

init();

})();
