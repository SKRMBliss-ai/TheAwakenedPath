# The Meditation Course: content inventory, traceability and gaps

## 1. What the source document actually contains

The supplied "Complete Course Roadmap" is a **channel trailer script** (about 4 minutes). It names the course framework, the two phases, five Phase 1 topics, four Phase 2 topics, and the three system rules. It does **not** contain exercise titles, steps, round lengths or per-exercise rules. (A later attachment was byte-identical to the first.)

You asked for the exercise-level detail to be designed from those topics. That is what was done. Every item is marked `provenance: 'source'` or `'designed'` in the content file, so it is always clear which is which.

## 2. Traceability: every source statement → where it lives

| # | Roadmap statement | Where it is implemented |
|---|---|---|
| 1 | "We hit the gym to train our bodies… how often do we train… our mind?" | Landing hero intro; `lesson-welcome` |
| 2 | "train our mind just like a physical muscle… clear the monkey mind, eliminate stress, build single-pointed concentration" | Landing hero; `course.intro` |
| 3 | "Whether your goal is… deep stress relief, sharper focus… or mastering meditation, the foundational exercise is identical: total mastery over your focus" | `lesson-welcome` |
| 4 | "No shortcuts… hold your attention on a single thought for 30 seconds" | `course.philosophy`, shown on the landing page |
| 5 | "6-month to 1-year transformation program, paired with the Mind Gym app" | `course.duration` |
| 6 | **Phase 1: Core Concentration (Exercises 1–10)** | Phase `phase1`, `ex-01`…`ex-10` |
| 7 | Brainwave state control | `ex-01`, `ex-02` (designed) |
| 8 | Backward counting under strict reset rules | `ex-03`, `ex-04`, `ex-05` (designed) |
| 9 | Single-word focus | `ex-06`, `ex-07` (designed) |
| 10 | 3D visual & sensory architecture | `ex-08`, `ex-09` (designed) |
| 11 | "Finally 10 full minutes of complete, unbroken mental silence" | `ex-10` (designed; round = 600 s) |
| 12 | **Phase 2: Applied Energy & Subtle Kinetic Training (Modules 11+)** | Phase `phase2`, `mod-11`…`mod-15` |
| 13 | "Episode 17 (Phase 2, Module 11: Bio-Energy Sensing & Hand Sensitivity)" | `mod-11`, title taken verbatim from the source |
| 14 | Bio-energy palm sensitivity | `mod-11`, `mod-12` (designed) |
| 15 | Focus-directed micro-rotation, paper rotors under sealed glass | `mod-13`, `mod-14` (designed) |
| 16 | Advanced kinetic projection | `mod-15` (designed) |
| 17 | **The Reset Rule:** tap Reset the instant a stray thought intrudes | `course.system[0]`, `lesson-system`; enforced in `engine.js` (`reset`) |
| 18 | **Earn Your Unlocks:** next exercise unlocks after 10 complete, flaw-free rounds in a row; no skipping ahead | `course.system[1]`; enforced server-side (`statusMap`, `completeRound`) |
| 19 | **Track Your Streaks** | Training-day streak (`dailyStreak`) and best run, shown in the dashboard |
| 20 | "Every video… integrates 1:1 with the Mind Gym app" | One video slot per exercise and practice (`videos[]`) |

## 3. Not implemented, on purpose

| Source item | Why |
|---|---|
| "Thought is energy… scattered thoughts dilute your energy" | A claim presented as fact. The course says it only as the programme's framing in `evidenceNote`, and says plainly that it is not a measured or established claim. |
| "Telekinesis — the ability to influence energy and matter with the mind" | Same. Phase 2 is taught as observation and experiment, and every module separates experience, observation, hypothesis and established evidence. The course never promises objects will move. |
| "Claim your 7-Day Bootcamp starter plan" | The roadmap does not define the plan. Nothing was invented. |
| "Hit Subscribe… download the app" | A YouTube channel call to action, not course content. |

## 4. Design decisions to review

1. **Exercise 10 requires 3 flawless rounds, not 10.** Each round is a full 10 minutes, so ten in a row would be 100 minutes. Change `roundsRequired` on `ex-10` to 10 if you prefer.
2. **Phase 2 uses completed *sessions*, not streaks,** and a reset never removes progress. The roadmap ties the "10 flawless rounds in a row" rule to the Reset Rule exercises, and Phase 2 modules are observation practices.
3. **Lessons never gate exercises.** Only exercises do. (Exercise 1 is open as soon as you are enrolled.)
4. **Round length is enforced by the server.** A round can only be counted after its real duration has passed. Rounds left more than 15 minutes past their end expire.
5. **Admins (verified email) can preview everything** to check the course. The normal student rules apply to everyone else.

## 5. Missing content you need to supply

- **YouTube videos:** 15 exercises × 2 slots + 4 lessons = **34 slots**, all currently "Video coming soon". See `VIDEO_OUTLINES.md`.
- **A review of every `designed` exercise** against how you actually teach it (titles, steps, round lengths).
- **Course artwork:** the course uses a generated SVG (ten concentric rings). Replace `components/Artwork.tsx` if you have commissioned art.
- **The 7-Day Bootcamp starter plan,** if you want it in the app.
