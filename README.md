# 🧠 Mental Maths

**A fast, free, mobile-friendly mental-maths trainer, designed as a Japanese stab-bound notebook** with 14 research-based exercises, adaptive difficulty (levels 1–10), a daily workout, timers, live generated music, day/night mode and progress tracking. No installs, no accounts, no tracking: everything runs in your browser and works offline.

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
- 🎵 **Music**: synthesised live with WebAudio, so no audio files and no copyright issues
- 🔊 Synthesised sound effects, haptics on phones
- 📓 **Washi-notebook interface** (inspired by Japanese stationery & craft): kinari washi paper with fibre texture and ruled lines, a vermilion margin, an indigo cloth spine with sashiko-style stitching, index tabs, taped index cards, paper clips and a *seigaiha* (wave) pattern desk. Sumi ink, ai indigo, shu vermilion, matcha and kincha gold, with a "night paper" variant
- 🔴 **Hanko seals**: a vermilion stamp slams onto each answer (正 right, 惜 near miss) and grades each round (満 優 良 努 習); exercise icons are kanji seals instead of emoji
- 🪵 **Soroban-style wooden keypad**, a timer that burns down like a *senko* incense stick, a pencil cursor that becomes a hanko stamp over buttons, an *ensō* circle that draws itself, and sakura petals (day) or fireflies (night) drifting over the page
- 📼 **Cassette player** for the music: three generated tracks in Japanese scales (Hirajoshi, Yo, In) with spinning reels
- ⌨️ **Any keyboard works**: laptop keys, the on-screen keypad, or your phone's own keyboard (choose in Settings → Answer input)
- 🧭 **Explore** page that lists everything, with search, filters and tilt-on-hover cards
- 📲 Installable PWA, fully offline

## 🔬 The science (and an honest note)
The training leans on well-supported learning principles: **retrieval practice** (Roediger & Karpicke, 2006), **spaced repetition** (Cepeda et al., 2006), **adaptive/deliberate practice**, **strategy instruction** and **number-sense** training (Halberda et al., 2008), plus **working-memory** tasks (n-back, flash totals). 

> ⚠️ No game has been *proven* to raise IQ. Working-memory training mostly improves the trained tasks (Melby-Lervåg et al., 2016). What the evidence does support is faster, more accurate calculation, stronger number sense and better strategy use, especially with short daily practice. The in-app **Science** page has the details and references.

## 🚀 Run locally
No build step. It's plain HTML/CSS/JS (≈ 100 KB of code plus ≈ 200 KB of self-hosted fonts, zero dependencies).
```bash
git clone https://github.com/Ajeet-iitk/mental-maths.git
cd mental-maths
python -m http.server 8000     # then open http://localhost:8000
```

## 🗂 Structure
| File | Purpose |
|---|---|
| `index.html`, `style.css`, `fonts.css` | App shell, responsive layout, day/night themes, washi-notebook styling, self-hosted fonts (Shippori Mincho, Zen Kaku Gothic New, Klee One) |
| `gen.js` | Question generators for all 14 exercises (pure logic, unit-testable in Node) |
| `app.js` | Sessions, adaptive engine, scoring, stats, badges, settings, Explore |
| `audio.js` | Procedural music + sound effects (WebAudio) |
| `bg.js` | Sakura petals / fireflies, ink splashes and the petal-shower celebration |
| `fx.js` | Ink splash on tap, papers-drop scroll reveal, maths-fact ticker |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline support and install metadata |

## 🔒 Privacy
All progress is stored in your browser's `localStorage` only. Export/import a JSON backup from **Settings**.

## 📄 License
MIT: free to use, modify and share.
