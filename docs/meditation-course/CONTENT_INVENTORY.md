# The Meditation Course: content inventory, traceability and gaps

The course is built from the Google Doc **"The Complete Course Roadmap"** (20 tabs, all read). Nothing in the exercise content is designed by the engineering team: every item names its source tab, and a test fails if one does not. The only things not from the document are listed in section 4.

## 1. Traceability: source tab → where it lives in the app

| # | Source tab | In the app |
|---|---|---|
| 1 | The Complete Course Roadmap | Phase names and structure; Phase 1 timeline (3 to 6 months); the six Phase 2 modules (titles and descriptions, `mod-11`…`mod-16`) |
| 2 | Intro | `lesson-welcome`, `lesson-roadmap`, the three rules (`course.system`) |
| 3 | Script 2: 7-Day Mind Gym Bootcamp & Progression System | `lesson-system`, the locking and unlocking rules, Exercise 1 reps/reset/benchmark |
| 4 | Day 1 Bootcamp Script | `day-1`; `practice-posture`; `practice-breathing`; start of `practice-bodyscan` |
| 5 | Day 2 Bootcamp Script | `day-2` |
| 6 | Day 3 Bootcamp Script | `day-3`; the shared "restarting is not failure" text shown on every exercise |
| 7 | Day 4 of the Mind Gym Bootcamp | `day-4` |
| 8 | Day 5 Bootcamp Script | `day-5` |
| 9 | Day 6 Bootcamp Script | `day-6` |
| 10 | Day 7 Bootcamp Script | `day-7` |
| 11 | Episode 8 – Exercise 2 | `ex-02` Counting Backwards by Twos |
| 12 | Episode 9: Exercise 3 | `ex-03` Counting Backwards by Threes |
| 13 | Episode 10: Exercise 4 | `ex-04` Single-Word Focus & Total Thought Lockdown |
| 14 | Episode 11: Exercise 5 | `ex-05` Object Examination & Mental Visualization |
| 15 | Episode 12: Exercise 6 | `ex-06` Multi-Sensory Visualization & Tactile Depth |
| 16 | Episode 13: Exercise 7 | `ex-07` Dynamic Motion & Mental Object Manipulation |
| 17 | Episode 14: Exercise 8 | `ex-08` Environmental Visualization & Complex Scene Creation |
| 18 | Episode 15: Exercise 9 | `ex-09` Auditory Concentration & Ticking Clock |
| 19 | Episode 16: Exercise 10 | `ex-10` Total Vacancy of Mind |
| 20 | Tab 20 | `practice-bodyscan`, the full 10-stage Progressive Sphere of Radiant White Light |

Exercise 1 (Counting Backwards from 100 to 0) is taught across tabs 3 to 10 and has no episode of its own; it is built from those.

## 2. How the source's rules are implemented

| Source rule | Implementation |
|---|---|
| Exercises 2 to 10 start locked; no skipping | Server-enforced; a direct API call to a locked exercise is refused |
| 10 complete, flaw-free rounds in a row unlocks the next | Server counts consecutive rounds; the 10th earns the unlock |
| Reset Rule: any stray thought, skipped or missed number → back to the start | The in-a-row count returns to 0 (the best run is kept) |
| Exercises 1 to 3: a round is one complete countdown inside a 10-minute app session | `roundKind: 'count'`: tap when you reach the end, then count again |
| Exercises 4 to 10: complete 10 flaw-free **10-minute sessions** | `roundKind: 'session'`: the server requires the full 10 minutes |
| Streaks, 10 to 30 minutes a day | Training-day streak and best run are tracked; longer sessions are not (see section 3) |

## 3. Contradictions and oddities in the source (flagged, not silently resolved)

1. **Bootcamp days differ between the overview and the scripts.** The overview (tab 3) says Day 3 launches Exercise 1, Day 4 handles distractions and the Reset Rule, Day 5 extends focus time, Day 6 is off-chair practice. The day scripts say Day 1 launches Exercise 1, Day 3 is the Reset Rule, Day 4 is stamina, Day 5 is off-chair, Day 6 is pushing your streak. **The app follows the day scripts.** Decide which you want.
2. **Phase 2 has two names.** "Applied Energy & Telekinesis Module" (roadmap tab) and "Applied Energy & Subtle Kinetic Training" (the trailer). The app uses the trailer's name. Episode 16 calls it "Applied Energy & Meditation Module" in its unlock text.
3. **Phase 2 size.** The trailer says "Modules 11+"; the roadmap tab lists six (11 to 16). The app lists six.
4. **Counting range.** Exercises 1 and 2 count down to 0; Exercise 3 counts down to 1.
5. **Examination time in Exercise 5.** The breakdown says 2 to 3 minutes; the rules say 2 minutes. Both are shown.
6. **Garbled dictation** at the top of the roadmap tab ("why did this happen mental state so those vertices…") was not used.
7. **Not student-facing, so omitted:** the "Why this multi-phase structure works for YouTube & the App" notes (about subscription retention), subscribe and comment prompts, the "shall we draft the next episode?" lines, a NotebookLM link on the Day 4 tab, and stray citation markers ("[20–27]") in Day 5.

## 4. Not from the source document

- **A pace floor for counting rounds** (Exercise 1: 45 s, Exercise 2: 30 s, Exercise 3: 25 s). The source has no minimum. It stops a round being counted instantly. Edit `minRoundSeconds` in `content.js`.
- **Honest framing notes** on terms such as "thought is energy", "Alpha and Theta" and the Phase 2 "etheric field" and psi-wheel language. The text itself is the source's; the notes say these are the programme's teaching language, not established facts. Phase 2 carries a note that there is no scientific evidence that focus can move objects, and quotes the source's own instruction to rule out heat and air currents.

## 5. Missing from the source: you need to supply

- **Phase 2 scripts (Modules 11 to 16).** Only titles and one-line descriptions exist, so these modules are shown as "script in development" and cannot be started. When a script is written, add its sections, steps, reset rule and benchmark to `content.js`, and remove `comingSoon`. Tab 1 and tab 19 both ask whether to draft Episode 17.
- **Guided practice videos or audio** for each exercise (the "practice" slot). The scripts mention recording guided audio but none exists.
- **YouTube videos** for every slot: see `VIDEO_SLOTS.md`.

## 6. App features the scripts mention that are not built

The scripts refer to app behaviour that does not exist yet. None of it was invented here.

| Mentioned in | Feature | Status |
|---|---|---|
| Day 5 | "Off-Chair Micro-Habits" in the daily log (log two everyday activities done with 100% single-task focus) | not built |
| Days 3 and 4 | Logging "how many clean numbers you reached before your first reset" and your highest clean count | not built (resets and best streak are tracked) |
| Days 4 and 7 | Growing session length from 10 up to 30 minutes | not built; sessions are 10 minutes |
| Episode 8 | A community leaderboard | not built |
| Episode 16 and tab 19 | A graduation certificate or screen for Exercise 10 (raised as a question, not a requirement) | not built |
| Day 7 | The bootcamp is "seven consecutive days" | not enforced; days are not released one at a time |
