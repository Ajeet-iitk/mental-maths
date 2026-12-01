# 🧠 Mental Maths

**A fast, free, mobile-friendly mental-maths trainer** with 14 research-based exercises, adaptive difficulty (levels 1–10), a daily workout, timers, live generated music, day/night mode and progress tracking. No installs, no accounts, no tracking: everything runs in your browser and works offline.

### 👉 **[Play it live → ajeet-iitk.github.io/mental-maths](https://ajeet-iitk.github.io/mental-maths/)**

<p align="center">
  <img src="screenshots/home-night.png" alt="Home screen, night mode" width="49%">
  <img src="screenshots/home-day.png" alt="Home screen, day mode" width="49%">
</p>

<p align="center">
  <img src="screenshots/mobile-home-day.png" alt="Mobile home" width="23%">
  <img src="screenshots/mobile-play-day.png" alt="Mobile keypad" width="23%">
  <img src="screenshots/mobile-target-night.png" alt="Make the Target puzzle" width="23%">
  <img src="screenshots/mobile-result-night.png" alt="Round results" width="23%">
</p>

## ✨ What's inside

### 14 exercises (each with 10 difficulty levels)
| Group | Exercises |
|---|---|
| **Core calculation** | ➕ Add & Subtract · ✖️ Multiply · ➗ Divide · 🧮 Order of Operations · 🔲 Squares, Cubes & Roots · ％ Fractions & Percent |
| **Speed tricks & number sense** | 🪄 Trick Trainer (11 shortcuts) · 🎯 Estimation · ⚖️ Quick Compare |
| **Memory & reasoning** | ⚡ Flash Total (anzan-style) · 🧠 Math N-Back · 🧩 Number Patterns · 🔍 Solve for X · 🎲 Make the Target (24 game) |

### Training features
- **Adaptive difficulty**: levels rise when you are accurate *and* fast, ease off when you struggle. Starts at 7×8, ends at 3-digit × 3-digit, 4-digit sums, 3-back and multi-step algebra.
- **Daily workout**: a rotating 5-exercise, ~5-minute routine, tuned to your levels.
- **Smart mistake review**: wrong answers return later as spaced-repetition "review" questions.
- **Formats & timers**: Classic (optional per-question countdown), ⏱ Sprint (30 s–5 min), ❤️ Survival (3 lives, rising difficulty), 🧘 Zen (no timers).
- **Progress**: XP, 8 ranks (Rookie → Human Calculator), daily streaks, 12 badges, 14-day activity chart, per-exercise accuracy/speed and focus suggestions.
- **Explanations**: every miss shows the answer and the rule or trick behind it.

### Atmosphere
- 🌗 **Day / Night mode** with a circular-reveal transition (follows your device by default)
- 🎵 **Music studio**: three generative tracks (Calm Focus, Lo-fi Flow, Energy Drive) synthesised live with WebAudio, with volume controls and a visualiser. No audio files, no copyright.
- 🔊 Synthesised sound effects, haptics on phones
- 🎛 **"Neon Lab" interface**: tactile 3D keycap buttons that press down (with shine sweep, ripples and magnetic pull), a custom glowing cursor orb with a trailing ring that sheds maths-symbol sparks, headings that "decode" from scrambled symbols, aurora + film-grain backdrop, spotlight cards with rotating gradient borders, scroll-reveal animations and a live maths-fact ticker
- ⌨️ **Any keyboard works**: laptop keys, the on-screen keypad, or your phone's own keyboard (choose in Settings → Answer input)
- ✨ Living background: floating maths symbols that dodge your cursor, twinkling stars and shooting stars at night, confetti on great rounds
- 🧭 **Explore** page that lists everything, with search, filters and tilt-on-hover cards
- 📲 Installable PWA, fully offline

## 🔬 The science (and an honest note)
The training leans on well-supported learning principles: **retrieval practice** (Roediger & Karpicke, 2006), **spaced repetition** (Cepeda et al., 2006), **adaptive/deliberate practice**, **strategy instruction** and **number-sense** training (Halberda et al., 2008), plus **working-memory** tasks (n-back, flash totals). 

> ⚠️ No game has been *proven* to raise IQ. Working-memory training mostly improves the trained tasks (Melby-Lervåg et al., 2016). What the evidence does support is faster, more accurate calculation, stronger number sense and better strategy use, especially with short daily practice. The in-app **Science** page has the details and references.

## 🚀 Run locally
No build step. It's plain HTML/CSS/JS (≈ 80 KB total, zero dependencies).
```bash
git clone https://github.com/Ajeet-iitk/mental-maths.git
cd mental-maths
python -m http.server 8000     # then open http://localhost:8000
```

## 🗂 Structure
| File | Purpose |
|---|---|
| `index.html`, `style.css`, `theme.css`, `fonts.css` | App shell, responsive layout, themes, "Neon Lab" styling, self-hosted fonts |
| `gen.js` | Question generators for all 14 exercises (pure logic, unit-testable in Node) |
| `app.js` | Sessions, adaptive engine, scoring, stats, badges, settings, Explore |
| `audio.js` | Procedural music + sound effects (WebAudio) |
| `bg.js` | Animated canvas background, symbol sparks and confetti |
| `fx.js` | Custom cursor, magnetic buttons, ripples, text decode, scroll reveal |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline support and install metadata |

## 🔒 Privacy
All progress is stored in your browser's `localStorage` only. Export/import a JSON backup from **Settings**.

## 📄 License
MIT: free to use, modify and share.
