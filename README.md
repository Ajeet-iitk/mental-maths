# Mental Maths

**A fast, free, mobile-friendly mental-maths dojo, designed as a Japanese stab-bound notebook.** 20 research-based exercises, adaptive levels (Shu-Ha-Ri), a daily kata, timers, a breathing garden, habit strips, a built-in guide and generated music. No installs, no accounts, no tracking: everything runs in your browser and works offline.

### 👉 **[Play it live → ajeet-iitk.github.io/mental-maths](https://ajeet-iitk.github.io/mental-maths/)**

<p align="center">
  <img src="screenshots/home-day.png" alt="Home screen in day mode with sakura trees" width="49%">
  <img src="screenshots/home-night.png" alt="Home screen at night with moon and fireflies" width="49%">
</p>
<p align="center">
  <img src="screenshots/dojo.png" alt="The Dojo: omikuji fortune, Daruma goal, zen garden" width="49%">
  <img src="screenshots/guide.png" alt="The Guide page" width="49%">
</p>
<p align="center">
  <img src="screenshots/mobile-home.png" alt="Mobile home" width="19%">
  <img src="screenshots/mobile-pencil.png" alt="Rough work with the pencil" width="19%">
  <img src="screenshots/mobile-soroban.png" alt="Soroban Visualiser" width="19%">
  <img src="screenshots/mobile-karuta.png" alt="Karuta Match memory cards" width="19%">
  <img src="screenshots/mobile-compare.png" alt="Quick Compare" width="19%">
</p>
<p align="center">
  <img src="screenshots/katana.png" alt="Katana Bamboo Cut" width="49%">
  <img src="screenshots/sumo.png" alt="Sumo Dohyo Duel" width="49%">
</p>

## What's inside

### 20 exercises, each with 10 levels
| Group | Exercises |
|---|---|
| **Core calculation** | Add & Subtract · Multiply · Divide · Order of Operations · Squares, Cubes & Roots · Fractions & Percent |
| **Speed tricks & number sense** | Trick Trainer (11 shortcuts) · Estimation (with a number line) · Quick Compare |
| **Reasoning & logic** | Solve for X · Number Patterns · Make the Target (the "24 game") |
| **Samurai & sumo games** | **Katana Bamboo Cut** (slice only the bamboo that equals the target, with slow-motion Kiai focus) · **Sumo Dohyō Duel** (out-calculate a wrestler and climb from Jonokuchi to Yokozuna) |
| **Memory, focus & visualisation** | Flash Total (anzan style) · Math N-Back · **Digit Span** · **Karuta Match** (memory cards) · **Focus Dojo** (go/no-go with rule switching) · **Soroban Visualiser** (read and set an abacus) |

### Training features
- **Adaptive difficulty with Shu-Ha-Ri stages**: levels rise when you are accurate *and* fast and ease when you struggle. Levels 1-3 are *Shu* (learn the forms), 4-7 *Ha* (adapt), 8-10 *Ri* (master).
- **Daily kata**: a rotating 5-exercise, ~5-minute routine tuned to your levels.
- **Smart mistake review**: wrong answers return later as spaced-repetition review questions.
- **Formats & timers**: Classic (optional per-question countdown), Sprint (30 s to 5 min), Survival (3 lives, rising difficulty), Zen (no timers).
- **Pencil for rough work**: tap the pencil in any game (or press **P**) and write on the paper with your finger, stylus or mouse. It clears with each question. On a laptop you can also just drag the mouse on blank paper on any page.
- **Progress**: XP and eight dojo belts (White to Grandmaster), streaks, 15 badges, a **Kaizen report** (this week vs last week), per-exercise stats and focus suggestions, and a per-question timeline after every round.
- **Explanations**: every miss shows the answer and the rule or trick behind it.

### The Dojo (look after the brain)
- **Omikuji**: a daily fortune slip with an evidence-based brain tip, a lucky number and a lucky exercise.
- **Daruma weekly goal**: paint one eye when you set a goal and the other when you reach it.
- **Zen garden**: guided breathing (box, 4-7-8, slow) with a raked-sand garden and a temple bell.
- **Habit strips (tanzaku)**: sleep, movement, water, screen breaks and learning, with a 7-day view.

### Guide
A built-in **Guide** page explains where everything is, which exercise to use for which goal ("Find my exercise"), how each format works, how to read the screen, the controls for every game, a weekly routine, FAQs and a glossary of the Japanese words used.

### Design inspired by Japanese stationery and craft
- A **stab-bound notebook** on an indigo cloth desk with a *seigaiha* wave pattern: washi paper with fibre texture, ruled lines, a vermilion margin, a stitched cloth spine, index tabs, washi tape and paper clips
- **Sakura scenery**: blossom trees beside the notebook, a vermilion sun by day and a moon with fireflies at night, plus a sumi-e blossom branch printed on the page. Petals drift across the screen by day.
- **Hanko seals** stamp every answer; the timer is a **senko incense stick** that burns down; the keypad is made of **soroban-style wooden tiles**
- **Cassette player** for the music: three generated tracks in Japanese scales (Hirajoshi, Yo, In)
- **Touchable blossoms**: sweep the cursor or a finger through the trees to rock them, click for a bigger shake, or shake your phone for a petal storm
- Pencil and stamp cursors, an *ensō* circle that draws itself, a haiku after each round
- All text is in English; Japanese terms (dojo, kata, kaizen…) are explained in the Guide
- Day / night themes with a circular-reveal transition (follows your device by default)

### Built to be fast and mobile friendly
- Plain HTML/CSS/JS with zero dependencies and self-hosted fonts; installable and fully offline (PWA)
- Bottom tab bar with a **More** menu on phones, thumb-sized wooden keys, an on-screen keypad *or* your phone's own keyboard (Settings → Answer input), and no horizontal scrolling at any width from 320 px up (checked automatically at seven screen sizes)
- Works with a laptop keyboard, touch, stylus or mouse

## The science (and an honest note)
The training leans on well-supported learning principles: **retrieval practice** (Roediger & Karpicke, 2006), **spaced repetition** (Cepeda et al., 2006), **adaptive/deliberate practice**, **strategy instruction**, **number-sense** training (Halberda et al., 2008), and **working-memory, inhibition and flexibility** tasks (n-back, digit span, go/no-go). The Dojo adds sleep, exercise and slow-breathing habits.

> ⚠️ No game has been *proven* to raise IQ. Working-memory training mostly improves the trained tasks (Melby-Lervåg et al., 2016). What the evidence does support is faster, more accurate calculation, stronger number sense and better strategy use, especially with short daily practice. The in-app **Science** page has the details and references.

## Run locally
No build step.
```bash
git clone https://github.com/Ajeet-iitk/mental-maths.git
cd mental-maths
python -m http.server 8000     # then open http://localhost:8000
```

## Structure
| File | Purpose |
|---|---|
| `index.html`, `style.css`, `fonts.css` | App shell, responsive layout, day/night themes, washi-notebook styling, self-hosted fonts (Shippori Mincho, Zen Kaku Gothic New, Klee One) |
| `gen.js` | Question generators and puzzle logic for the exercises (pure, unit-testable in Node) |
| `arts.js` | Hand-built SVG artwork: katana, bamboo, dusk garden, sumo hall, wrestlers, referee |
| `app.js` | Sessions, adaptive engine, game runners, scoring, stats, badges, settings, Explore |
| `dojo.js` | Dojo (omikuji, Daruma, zen garden, habits) and the Guide page |
| `ink.js` | Pencil scribbling and rough-work mode |
| `scenery.js` | Sakura trees, sun / moon and the page watermark |
| `audio.js` | Procedural music + sound effects (WebAudio) |
| `bg.js`, `fx.js` | Falling petals / fireflies, celebrations, scroll reveal, ticker |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline support and install metadata |

## Privacy
All progress is stored in your browser's `localStorage` only. Export/import a JSON backup from **Settings**.

## Credits
- Background music: *Cherry Blossoms* by Tomomi Kato (track 301650). Check the licence of the source you downloaded it from before redistributing; swap `audio/cherry-blossoms.mp3` for your own track if needed.
- Ideas from open-source mental-maths and soroban trainers; no code copied.

## License
MIT: free to use, modify and share.

## Timers & traditional touches
- **Choose your own timer** in every game's start sheet: round timer (1–10 min), per-question limit (5–60 s), sprint length, or bout pace for Sumo. Choices are remembered per game.
- **Senko incense timer**: a burning stick with a glowing ember, rising smoke and ash that burns down as time runs out (turns red and flickers when low).
- **Japanese decorations in motion** (Settings → Japanese decorations): swaying paper lanterns, a wind chime, koi swimming along the bottom, seigaiha wave rules under headings, and hanabi fireworks after a good round.

## Exam Arena (fast and tough)
- **Torii Gate Dash**: three torii gates rush down a road toward you, each carrying a number. Pick the lane with the right answer before they pass.
- **Daruma Tower Drop**: solve the bottom block to knock it out. New blocks keep arriving, and mistakes let the tower grow until it collapses.
- **Tenbin Balance**: two calculations sit on a balance. Is the left heavier, equal or lighter? Quantity-comparison practice at exam speed.
- On phones, a floating pencil button on every screen turns on rough work, with pencil, duster, undo, clear and done controls.

## Four seasons
The whole notebook follows the calendar (or pick a season in Settings → Season):
- **Spring:** pink sakura and falling petals.
- **Summer:** green leaves, fireflies, a string of festival lanterns across the top and occasional hanabi fireworks.
- **Autumn:** maple trees with falling red and gold leaves, and warm gold paper.
- **Winter:** snow-covered branches, drifting snow, a glowing stone snow-lantern, and cool pale paper.
The paper tint applies to the default washi paper; a paper you choose yourself is left untouched.

## Pencil colours & calligraphy
Settings → Display has **Pencil colour** (graphite, vermilion, indigo, matcha, sakura pink, persimmon, wisteria, gold), **Pen style** (pencil or a broad-nib **calligraphy brush** that is thick on downstrokes and thin on cross-strokes) and **Pen thickness**. The same colour dots and a Brush toggle sit in the rough-work toolbar during a game and in the phone pencil toolbar.

## Speed
The page loads from two small minified bundles plus one stylesheet (15 requests instead of 24 on a cold load). The scenery, pencil and decorations load after the first paint, fonts are inlined and swapped in, audio loads only when played, and the service worker serves repeat visits instantly from cache while refreshing in the background. On an emulated slow phone (4x CPU, 1.6 Mbps) first paint went from about 2.9 s to 1.7 s and full load from 6.2 s to 3.6 s.
After editing any source file, run `npm install` once and then `npm run build` to regenerate `dist/` before committing.

## Kaiju Siege (work in progress)
A giant monster storms toward Tokyo. Solve each sum and tap the right answer to fire a missile; four correct in a row makes a double hit. A wrong or late answer lets it breathe atomic fire and flatten the nearest building. Defeat it before the city falls and a bigger one arrives. The card is marked with police tape while the game is still being polished.
