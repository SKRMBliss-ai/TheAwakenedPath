# YouTube video slots

_Generated from `functions/meditation-course/content.js`._

You already have a script for almost every video, so each slot below is mapped to the tab of your Google Doc it comes from.

## How to add a video

1. Upload the video to YouTube.
2. Open `functions/meditation-course/content.js`, find the item, and in its `videos` array set `url` to the YouTube link (or the 11-character id).
3. Deploy: `firebase deploy --only functions:meditationCourse`.

Exercises have two slots: **explain** (the episode) and **practice** (a guided session you may want to record as audio or video). Everything else has one slot. An empty slot shows "Video coming soon".

## Slot checklist (45 slots)

| # | Step | Slot | Title | Source script tab | Status |
|---|---|---|---|---|---|
| 1 | Welcome | `lesson-welcome` / `video` | Welcome: Train Your Mind Like a Muscle (channel trailer) | Intro | to record |
| 2 | Roadmap | `lesson-roadmap` / `video` | Your Roadmap: Two Phases | Intro; The Complete Course Roadmap | to record |
| 3 | The system | `lesson-system` / `video` | The Mind Gym System: Reset, Unlock, Streak | Intro; Script 2: The 7-Day Mind Gym Bootcamp & Progression System | to record |
| 4 | Practice | `practice-posture` / `video` | Setting Up Your Space & Posture | Day 1 Bootcamp Script (Part 1) | to record |
| 5 | Practice | `practice-breathing` / `video` | 5-5-5-5 Rhythmic Breathing | Day 1 Bootcamp Script (Part 2); Day 2 Bootcamp Script (Part 2) | to record |
| 6 | Practice | `practice-bodyscan` / `video` | The Progressive Sphere of Radiant White Light (guided) | Tab 20 (Part 3, Stage 2); Day 1 Bootcamp Script (Part 3) | to record |
| 7 | Day 1 | `day-1` / `video` | Day 1 Bootcamp: Space Setup, Posture & Deep Relaxation | Day 1 Bootcamp Script | to record |
| 8 | Day 2 | `day-2` / `video` | Day 2 Bootcamp: The Deep Relaxation & Brainwave Shift | Day 2 Bootcamp Script | to record |
| 9 | Day 3 | `day-3` / `video` | Day 3 Bootcamp: Taming the “Monkey Mind” & Mastering the Reset Rule | Day 3 Bootcamp Script | to record |
| 10 | Day 4 | `day-4` / `video` | Day 4 Bootcamp: Extending Focus Time & Building Mental Stamina | Day 4 of the Mind Gym Bootcamp | to record |
| 11 | Day 5 | `day-5` / `video` | Day 5 Bootcamp: Off-Chair Mind Training & Daily Thought Control | Day 5 Bootcamp Script | to record |
| 12 | Day 6 | `day-6` / `video` | Day 6 Bootcamp: Pushing Your Streak & Eliminating Subtle Distractions | Day 6 Bootcamp Script | to record |
| 13 | Day 7 | `day-7` / `video` | Day 7 Bootcamp: Graduation Check-In & Your Long-Term Practice | Day 7 Bootcamp Script | to record |
| 14 | Exercise 1 | `ex-01` / `explain` | Exercise 1: Counting Backwards from 100 to 0 | Script 2; Day 1–7 Bootcamp Scripts | to record |
| 15 | Exercise 1 | `ex-01` / `practice` | Exercise 1: guided practice | _no script yet_ | to record |
| 16 | Exercise 2 | `ex-02` / `explain` | Episode 8: Exercise 2: Counting Backwards by Twos | Episode 8 - execise 2 | to record |
| 17 | Exercise 2 | `ex-02` / `practice` | Exercise 2: Counting Backwards by Twos: guided practice | _no script yet_ | to record |
| 18 | Exercise 3 | `ex-03` / `explain` | Episode 9: Exercise 3: Counting Backwards by Threes | Episode 9 Script: Exercise 3 (Counting by 3s) | to record |
| 19 | Exercise 3 | `ex-03` / `practice` | Exercise 3: Counting Backwards by Threes: guided practice | _no script yet_ | to record |
| 20 | Exercise 4 | `ex-04` / `explain` | Episode 10: Exercise 4: Single-Word Focus & Total Thought Lockdown | Episode 10 Script: Exercise 4 (Single-Word Focus) | to record |
| 21 | Exercise 4 | `ex-04` / `practice` | Exercise 4: Single-Word Focus & Total Thought Lockdown: guided practice | _no script yet_ | to record |
| 22 | Exercise 5 | `ex-05` / `explain` | Episode 11: Exercise 5: Object Examination & Mental Visualization | Episode 11 Script: Exercise 5 (Object Examination) | to record |
| 23 | Exercise 5 | `ex-05` / `practice` | Exercise 5: Object Examination & Mental Visualization: guided practice | _no script yet_ | to record |
| 24 | Exercise 6 | `ex-06` / `explain` | Episode 12: Exercise 6: Multi-Sensory Visualization & Tactile Depth | Episode 12 Script: Exercise 6 (Multi-Sensory Visualization) | to record |
| 25 | Exercise 6 | `ex-06` / `practice` | Exercise 6: Multi-Sensory Visualization & Tactile Depth: guided practice | _no script yet_ | to record |
| 26 | Exercise 7 | `ex-07` / `explain` | Episode 13: Exercise 7: Dynamic Motion & Mental Object Manipulation | Episode 13 Script: Exercise 7 (Dynamic Motion) | to record |
| 27 | Exercise 7 | `ex-07` / `practice` | Exercise 7: Dynamic Motion & Mental Object Manipulation: guided practice | _no script yet_ | to record |
| 28 | Exercise 8 | `ex-08` / `explain` | Episode 14: Exercise 8: Environmental Visualization & Complex Scene Creation | Episode 14 Script: Exercise 8 (Environmental Visualization) | to record |
| 29 | Exercise 8 | `ex-08` / `practice` | Exercise 8: Environmental Visualization & Complex Scene Creation: guided practice | _no script yet_ | to record |
| 30 | Exercise 9 | `ex-09` / `explain` | Episode 15: Exercise 9: Auditory Concentration & Ticking Clock Visualization | Episode 15 Script: Exercise 9 (Auditory Concentration) | to record |
| 31 | Exercise 9 | `ex-09` / `practice` | Exercise 9: Auditory Concentration & Ticking Clock Visualization: guided practice | _no script yet_ | to record |
| 32 | Exercise 10 | `ex-10` / `explain` | Episode 16: Exercise 10: Total Vacancy of Mind | Episode 16 Script: Exercise 10 (Total Vacancy of Mind) | to record |
| 33 | Exercise 10 | `ex-10` / `practice` | Exercise 10: Total Vacancy of Mind: guided practice | _no script yet_ | to record |
| 34 | Module 11 (in development) | `mod-11` / `explain` | Module 11: Bio-Energy Sensing & Hand Sensitivity Workouts | The Complete Course Roadmap | to record |
| 35 | Module 11 (in development) | `mod-11` / `practice` | Module 11: guided practice | _no script yet_ | to record |
| 36 | Module 12 (in development) | `mod-12` / `explain` | Module 12: Aura & Energy Field Awareness | The Complete Course Roadmap | to record |
| 37 | Module 12 (in development) | `mod-12` / `practice` | Module 12: guided practice | _no script yet_ | to record |
| 38 | Module 13 (in development) | `mod-13` / `explain` | Module 13: Psi-Wheel Construction & Setup | The Complete Course Roadmap | to record |
| 39 | Module 13 (in development) | `mod-13` / `practice` | Module 13: guided practice | _no script yet_ | to record |
| 40 | Module 14 (in development) | `mod-14` / `explain` | Module 14: Micro-Telekinesis (Psi-Wheel Rotation) | The Complete Course Roadmap | to record |
| 41 | Module 14 (in development) | `mod-14` / `practice` | Module 14: guided practice | _no script yet_ | to record |
| 42 | Module 15 (in development) | `mod-15` / `explain` | Module 15: Distance & Draft-Proof Enclosures | The Complete Course Roadmap | to record |
| 43 | Module 15 (in development) | `mod-15` / `practice` | Module 15: guided practice | _no script yet_ | to record |
| 44 | Module 16 (in development) | `mod-16` / `explain` | Module 16: Heavier Object Focus & Direct Kinetic Projection | The Complete Course Roadmap | to record |
| 45 | Module 16 (in development) | `mod-16` / `practice` | Module 16: guided practice | _no script yet_ | to record |
