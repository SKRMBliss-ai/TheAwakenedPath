// ─────────────────────────────────────────────────────────────────────────────
// THE MEDITATION COURSE — curriculum & video slots
//
// This file is the single place to edit course content. It lives on the server
// so exercise detail is only ever sent to eligible, signed-in members; students
// can't read it from the app bundle or by guessing URLs.
//
// TO ADD A YOUTUBE VIDEO: find the item below, then in its `videos` array paste
// the link (or the 11-character id) into `url`. Every exercise has two slots:
//   • "explain"  — the teaching video for the exercise
//   • "practice" — the guided practice session
// Lessons have one slot, "video". Leave `url: null` to show "Video coming soon".
// After editing, deploy with:  firebase deploy --only functions:meditationCourse
//
// PROVENANCE — be clear about where each piece of content comes from:
//   provenance: 'source'    → taken from the course roadmap document
//   provenance: 'designed'  → designed by the Mind Gym course team's instructional
//                             design from the roadmap's topics. The roadmap names
//                             the topics but not the exercise-level detail.
// Please review every 'designed' item and change anything that doesn't match how
// you teach it. Nothing else in the app depends on the wording.
//
// EVIDENCE — the roadmap uses language such as "brainwave state control" and
// "telekinesis". This course teaches them as practices and experiments. It does
// not claim that people can measure or control brainwaves by will, or that focus
// can physically move objects, and none of the copy below says so.
// ─────────────────────────────────────────────────────────────────────────────

const RESET_STRICT =
  'The moment a stray thought pulls your attention away, tap Reset. The round ends there, your count of flawless rounds in a row returns to zero, and you simply begin again. A reset is information, not failure: noticing the thought is the skill you are training.';

const RESET_GENTLE =
  'Phase 2 sessions are observation sessions, so a reset never takes away earlier progress. If your attention leaves the practice, tap Reset to end that session without counting it and begin a fresh one when you are ready.';

const WHEN_LOST_STRICT = [
  'Do not scold yourself. Noticing is the training.',
  'Tap Reset at once rather than trying to rescue the round.',
  'Take one slow breath, then begin the next round.',
  'If you reset several times in a row, shorten the session for today and come back tomorrow. Consistency counts more than one long sitting.',
];

const lessonVideo = (title) => [{ id: 'video', title, url: null, durationHint: null }];
const exerciseVideos = (num, name, outlineExplain, outlinePractice) => [
  { id: 'explain', title: `Exercise ${num}: ${name} — explained`, url: null, durationHint: null, outline: outlineExplain },
  { id: 'practice', title: `Exercise ${num}: ${name} — guided practice`, url: null, durationHint: null, outline: outlinePractice },
];

const course = {
  id: 'mind_gym_meditation',
  title: 'The Meditation Course',
  subtitle: 'Train your mind like a muscle',
  intro: [
    'We hit the gym to train our bodies, build muscle and gain physical strength. But how often do we actually train the most powerful tool we own — our mind?',
    'In this course you train your mind the way you would train a muscle: a proven, step-by-step regimen designed to clear the monkey mind, ease stress and build single-pointed concentration.',
  ],
  philosophy:
    'There are no shortcuts. You cannot master advanced practices if you cannot hold your attention on a single thing for thirty seconds without being pulled away. So the course is sequential: each exercise earns the next.',
  whatItIs:
    'A long-term concentration and meditation programme paired with the Mind Gym app. Phase 1 builds baseline mental stamina. Phase 2 applies that focus to subtle sensing and observation practices.',
  duration: 'A 6-month to 1-year programme. Train a little, often.',
  learn: [
    'Settle into a calm, alert state at will',
    'Hold attention on one thing without drifting',
    'Count, repeat and visualise under strict focus rules',
    'Rest in ten full minutes of mental silence',
    'Then explore subtle sensing as careful observation',
  ],
  expectations: [
    'Train most days. Short and regular beats long and rare.',
    'Be honest with the Reset button. Nobody sees the count but you.',
    'You cannot skip ahead. Each exercise opens after you have earned it.',
    'Expect resets. Every student has them, especially at the start.',
  ],
  system: [
    { title: 'The Reset Rule', text: 'The instant a stray thought intrudes during a round, tap Reset.' },
    { title: 'Earn your unlocks', text: 'You cannot skip ahead. The next exercise opens once you log 10 complete, flawless rounds in a row.' },
    { title: 'Track your streaks', text: 'Watch your mental stamina grow day by day as you build lifelong discipline.' },
  ],
  evidenceNote:
    'This course teaches concentration practices and, in Phase 2, personal observation experiments. Terms such as “brainwave state” and “energy” describe what practitioners experience and how the programme is organised. The course does not claim that brain activity is measured or controlled, or that attention can physically move objects. Sensations you notice are personal, subjective experience.',
};

const phases = [
  {
    id: 'start',
    order: 0,
    kicker: 'Begin here',
    title: 'Welcome & Set-up',
    blurb: 'How the course works, the Reset Rule, and how to prepare your space.',
  },
  {
    id: 'phase1',
    order: 1,
    kicker: 'Phase 1 · Exercises 1–10',
    title: 'Core Concentration',
    blurb:
      'Build your baseline mental stamina: brainwave state control, backward counting under strict reset rules, single-word focus, 3D visual and sensory architecture, and finally 10 full minutes of complete, unbroken mental silence.',
  },
  {
    id: 'phase2',
    order: 2,
    kicker: 'Phase 2 · Modules 11+',
    title: 'Applied Energy & Subtle Kinetic Training',
    blurb:
      'Opens once you graduate Phase 1: bio-energy palm sensitivity, focus-directed micro-rotation with paper rotors under sealed glass enclosures, and advanced kinetic projection — taught as observation and experiment.',
  },
];

const items = [
  // ══ BEGIN HERE ════════════════════════════════════════════════════════════
  {
    id: 'lesson-welcome', kind: 'lesson', phase: 'start', number: null, provenance: 'source',
    title: 'Welcome — Train Your Mind Like a Muscle',
    objective: 'Understand what this course is, who it is for and where it leads.',
    body: [
      'We hit the gym to train our bodies, build muscle and gain physical strength. But how often do we actually train the most powerful tool we own — our mind?',
      'Our core training manual includes concepts from mental power research. But whether your goal is deep stress relief, sharper focus at work or mastering meditation, the foundational exercise is identical: total mastery over your focus.',
      'This isn’t a quick five-minute life hack. It is a real, disciplined mental conditioning path for anyone serious about discovering what their mind can do.',
    ],
    completion: 'Watch or read the lesson, then tap “I’m ready to begin”.',
    videos: lessonVideo('Welcome — Train Your Mind Like a Muscle'),
  },
  {
    id: 'lesson-system', kind: 'lesson', phase: 'start', number: null, provenance: 'source',
    title: 'How the Mind Gym System Works',
    objective: 'Learn the three rules that run the whole programme: Reset, Unlock, Streak.',
    body: [
      'The Reset Rule: the instant a stray thought intrudes during your workout, you tap Reset.',
      'Earn Your Unlocks: you cannot skip ahead. The app only unlocks the next exercise once you log 10 complete, flaw-free rounds in a row.',
      'Track Your Streaks: watch your mental stamina grow day by day as you build lifelong discipline.',
    ],
    completion: 'Read the three rules, then tap “I understand the rules”.',
    videos: lessonVideo('How the Mind Gym System Works'),
  },
  {
    id: 'lesson-roadmap', kind: 'lesson', phase: 'start', number: null, provenance: 'source',
    title: 'Your Roadmap — Two Phases',
    objective: 'See the whole journey: Phase 1 Core Concentration, then Phase 2 Applied Energy & Subtle Kinetic Training.',
    body: [
      'Phase 1: Core Concentration (Exercises 1–10). You build baseline mental stamina: brainwave state control, backward counting under strict reset rules, single-word focus, 3D visual and sensory architecture, and finally 10 full minutes of complete, unbroken mental silence.',
      'Phase 2: Applied Energy & Subtle Kinetic Training (Modules 11+). Once you graduate from Phase 1 you open the vault to external energy projection: bio-energy palm sensitivity, focus-directed micro-rotation with paper rotors under sealed glass enclosures, and advanced kinetic projection.',
    ],
    completion: 'Read the roadmap, then tap “Show me the path”.',
    videos: lessonVideo('Your Roadmap — Two Phases'),
  },
  {
    id: 'lesson-setup', kind: 'lesson', phase: 'start', number: null, provenance: 'designed',
    title: 'Preparing to Train: Posture, Space & Breath',
    objective: 'Set up once, so every session starts easily.',
    body: [
      'Choose a quiet spot and silence your phone. A phone within reach keeps pulling the mind towards it, so put it in another room if you can.',
      'Sit upright but relaxed with your spine long and your hands resting. A chair is perfectly fine; comfort matters more than a particular posture.',
      'Take three slow breaths, letting each exhale be a little longer than the inhale, and let your eyes close or soften.',
      'Train at roughly the same time each day. The habit does as much work as the exercise.',
    ],
    completion: 'Read the set-up notes, then tap “My space is ready”.',
    videos: lessonVideo('Preparing to Train: Posture, Space & Breath'),
  },

  // ══ PHASE 1 · CORE CONCENTRATION ══════════════════════════════════════════
  {
    id: 'ex-01', kind: 'exercise', phase: 'phase1', number: 1, provenance: 'designed',
    roadmapTopic: 'Brainwave state control',
    title: 'Settling: Calm, Alert Attention',
    objective: 'Move from a busy, scattered mind into a calm but awake state, and learn to recognise it.',
    skill: 'State control: relaxing the body while keeping the mind alert.',
    whyFollows: 'This is where every later exercise starts. Concentration is hard from a scattered state, so you learn to settle first.',
    steps: [
      'Sit as described in “Preparing to Train”. Close or soften your eyes.',
      'Take three slow breaths, each exhale longer than the inhale.',
      'Relax your forehead, jaw, shoulders and hands, one at a time.',
      'Rest your attention on the feeling of the breath at the nostrils or chest. Do not change the breath.',
      'Stay with that single sensation until the timer ends.',
      'Tap “Flawless” if your attention stayed with the breath, or Reset if a thought carried you away.',
    ],
    duration: '1 minute per round', roundSeconds: 60, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'One full minute with your attention resting on the breath and no thought carrying you away. A thought that passes without taking you with it is fine.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'Restlessness or fidgeting: relax the shoulders and jaw again, then continue.',
      'Drowsiness: lift the crown of your head and open your eyes slightly.',
      'Trying too hard: effort tightens the mind. Soften and let the breath come to you.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'One-minute timer with a slow breathing guide. Reset is available at any moment. Flawless is offered when time is up.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 2: Breath-Anchored Calm.',
    videos: exerciseVideos(1, 'Settling', [
      'Why settle before you concentrate?',
      'Posture, relaxation and the breath as an anchor',
      'What a flawless round feels like, and what a reset looks like',
      'The Reset Rule and the 10-in-a-row unlock',
      'A note on terms: “brainwave state” here means a calm, alert state, not a measured one',
    ], [
      'Settle together with three slow breaths',
      'Guided body relaxation',
      'Silent minute with a gentle bell at the end',
      'Repeat for as many rounds as you wish',
    ]),
  },
  {
    id: 'ex-02', kind: 'exercise', phase: 'phase1', number: 2, provenance: 'designed',
    roadmapTopic: 'Brainwave state control',
    title: 'Breath-Anchored Calm: Counting Ten Breaths',
    objective: 'Hold the calm, alert state for longer, using a simple count to keep the mind from drifting.',
    skill: 'Sustained state control with a light attention anchor.',
    whyFollows: 'Exercise 1 taught you to settle for one minute. This stretches that to two and adds a count, so you can tell exactly when your attention slips.',
    steps: [
      'Settle as in Exercise 1.',
      'Count each exhale silently from 1 to 10.',
      'When you reach 10, begin again at 1.',
      'If you lose count or find yourself counting past 10 without noticing, that was a thought: tap Reset.',
      'Continue until the timer ends, then tap “Flawless” if the count was unbroken.',
    ],
    duration: '2 minutes per round', roundSeconds: 120, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'Two minutes of unbroken counting with no lost count and no wandering.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'Losing count at 7 or 8: slow down. The count follows the breath, not the other way round.',
      'Counting becomes automatic and the mind wanders: bring a little more interest to each number.',
      'Boredom: notice it, and keep counting. Boredom is a passing state like any other.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'Two-minute timer. A quiet reminder of the count range. Reset at any moment.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 3: Backward Counting, 20 to 1.',
    videos: exerciseVideos(2, 'Breath-Anchored Calm', [
      'From one minute to two: what changes',
      'The count as a lie-detector for attention',
      'Common slips: losing count, counting on autopilot',
      'How to respond when you reset',
    ], [
      'Short settling sequence',
      'Two silent minutes of counting with a closing bell',
      'Reflection: where did the mind go?',
    ]),
  },
  {
    id: 'ex-03', kind: 'exercise', phase: 'phase1', number: 3, provenance: 'designed',
    roadmapTopic: 'Backward counting under strict reset rules',
    title: 'Backward Counting: 20 to 1',
    objective: 'Train attention under a strict rule: any slip, however small, means starting again.',
    skill: 'Error detection and sustained attention under a task that cannot be done on autopilot.',
    whyFollows: 'You can now settle and hold a simple count. Counting backwards demands more attention, and the strict reset rule makes every lapse visible.',
    steps: [
      'Settle your breath for a moment.',
      'Silently count backwards from 20 to 1, one number per exhale.',
      'The instant you notice a wrong number, a skipped number or a wandering thought, tap Reset. You start again from 20 in the next round.',
      'Do not fix the mistake and carry on. A mistake means starting again.',
      'When you reach 1 with no slip, wait for the timer to finish and tap “Flawless”.',
    ],
    duration: 'About 1½ minutes per round', roundSeconds: 75, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'A clean run from 20 to 1 with no wrong number, no skipped number and no wandering.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'Rushing the numbers: speed is not the aim. Match each number to an exhale.',
      'Slipping at 10 or 11: pause on the exhale and say the next number clearly in your mind.',
      'Tension in the forehead: soften it. Strain makes slips more likely.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'A round runs for its minimum time. Reset is always available. Flawless is offered at the end.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 4: Backward Counting, 50 to 1.',
    videos: exerciseVideos(3, 'Backward Counting 20 to 1', [
      'Why counting backwards trains attention',
      'The strict reset rule: why we do not “fix and carry on”',
      'Pacing the numbers with the breath',
      'Handling the moment of a slip kindly',
    ], [
      'Settle',
      'Guided countdown from 20 with a closing bell',
      'Repeat rounds with a short pause between',
    ]),
  },
  {
    id: 'ex-04', kind: 'exercise', phase: 'phase1', number: 4, provenance: 'designed',
    roadmapTopic: 'Backward counting under strict reset rules',
    title: 'Backward Counting: 50 to 1',
    objective: 'Carry the same strict standard over a longer run, building stamina.',
    skill: 'Endurance of attention across two to three minutes.',
    whyFollows: 'Twenty numbers took about a minute and a half. Fifty asks you to stay precise for much longer, and the strict reset rule remains unchanged.',
    steps: [
      'Settle your breath.',
      'Silently count backwards from 50 to 1, one number per exhale.',
      'Any wrong number, skipped number or wandering thought: tap Reset and begin again from 50.',
      'Keep the same calm pace throughout. Do not speed up near the end.',
      'When you reach 1 cleanly, wait for the timer to finish and tap “Flawless”.',
    ],
    duration: 'About 3 minutes per round', roundSeconds: 150, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'A clean run from 50 to 1 at an even pace.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'Mid-count fatigue around 30: relax the shoulders and keep the pace.',
      'Anticipating the end: notice the wish to be finished and keep counting.',
      'Mixing up the tens: slow down at each ten and say it clearly.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'About three-minute round. Reset available throughout. Flawless offered at the end.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 5: Counting Back in Threes.',
    videos: exerciseVideos(4, 'Backward Counting 50 to 1', [
      'From 20 to 50: what changes',
      'Holding an even pace',
      'Mid-run fatigue and how to meet it',
    ], [
      'Settle',
      'Guided countdown from 50',
      'Rest and repeat',
    ]),
  },
  {
    id: 'ex-05', kind: 'exercise', phase: 'phase1', number: 5, provenance: 'designed',
    roadmapTopic: 'Backward counting under strict reset rules',
    title: 'Counting Back in Threes',
    objective: 'Add a small mental rule to the count so the mind has to stay engaged.',
    skill: 'Attention with light working-memory load.',
    whyFollows: 'Plain counting can become automatic. Counting in threes requires you to keep a rule in mind, so you cannot coast.',
    steps: [
      'Settle your breath.',
      'Silently count backwards in threes from 60: 60, 57, 54 and so on down to 3.',
      'One number per exhale.',
      'Any wrong number or wandering thought: tap Reset and begin again from 60.',
      'At 3, wait for the timer to finish and tap “Flawless”.',
    ],
    duration: 'About 1½ minutes per round', roundSeconds: 75, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'A clean run from 60 to 3 in threes with no error and no wandering.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'Doing the sum anxiously: treat each subtraction as a gentle step, not a test.',
      'Losing the sequence: if you cannot name the next number, that is a reset. Begin again from 60.',
      'Frustration: arithmetic is only a tool here. The aim is steady attention.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'About 75-second round with Reset available throughout.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 6: Single-Word Focus, Held in Breath.',
    videos: exerciseVideos(5, 'Counting Back in Threes', [
      'Why add a rule to the count?',
      'Doing it without strain',
      'Resets in this exercise',
    ], [
      'Settle',
      'Guided countdown in threes from 60',
      'Rest and repeat',
    ]),
  },
  {
    id: 'ex-06', kind: 'exercise', phase: 'phase1', number: 6, provenance: 'designed',
    roadmapTopic: 'Single-word focus',
    title: 'Single-Word Focus: Held in Breath',
    objective: 'Condense the mind onto one word, so only one thing occupies attention.',
    skill: 'Single-pointed focus with one chosen object.',
    whyFollows: 'Counting has numbers that change. Now the object stays the same, so a drifting mind has nothing to hide behind.',
    steps: [
      'Choose one neutral word, such as “calm” or “one”. Use the same word for the whole exercise.',
      'Settle your breath.',
      'On each exhale, repeat the word silently, softly and evenly.',
      'Let other thoughts pass without following them.',
      'If another thought replaces the word, tap Reset.',
      'At the end of the timer, tap “Flawless” if the word held.',
    ],
    duration: '2 minutes per round', roundSeconds: 120, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'Two minutes in which only the word occupied the foreground of your mind.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'The word starts to feel meaningless: that is normal. Keep repeating it gently.',
      'Another word creeps in: treat it as a thought and return to your word.',
      'Rhythm becomes mechanical: say it as if it were new each time.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'Two-minute timer. Optional breathing guide. Reset available throughout.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 7: Single-Word Focus, Held in Stillness.',
    videos: exerciseVideos(6, 'Single-Word Focus: Held in Breath', [
      'Choosing your word',
      'Repeating it with the breath',
      'What counts as a thought?',
    ], [
      'Settle',
      'Guided word repetition',
      'Closing bell',
    ]),
  },
  {
    id: 'ex-07', kind: 'exercise', phase: 'phase1', number: 7, provenance: 'designed',
    roadmapTopic: 'Single-word focus',
    title: 'Single-Word Focus: Held in Stillness',
    objective: 'Hold the word with less effort, until it becomes a quiet point of attention rather than a repetition.',
    skill: 'Effortless sustained focus.',
    whyFollows: 'Repeating the word in time with the breath is still a lot of activity. Here you let the repetition fade and hold only the word’s presence.',
    steps: [
      'Choose the same word as in Exercise 6.',
      'Repeat it silently with each exhale for the first 30 seconds.',
      'Then stop repeating. Simply hold the word, as if resting your attention on it.',
      'If you notice yourself repeating again or another thought arrives, tap Reset.',
      'At the end of the timer, tap “Flawless” if the word was held.',
    ],
    duration: '3 minutes per round', roundSeconds: 180, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'Three minutes with the word held steadily, with no other thought taking its place.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'The word disappears: bring it gently back and keep resting on it.',
      'Drifting into pleasant daydream: that counts as a thought. Reset.',
      'Over-gripping: hold the word lightly, like holding a bird.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'Three-minute timer with a soft cue at 30 seconds. Reset available throughout.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 8: Building a 3D Object.',
    videos: exerciseVideos(7, 'Single-Word Focus: Held in Stillness', [
      'From repeating to resting',
      'How lightly to hold',
      'Spotting a daydream',
    ], [
      'Settle',
      'Repeat for 30 seconds, then hold in stillness',
      'Closing bell',
    ]),
  },
  {
    id: 'ex-08', kind: 'exercise', phase: 'phase1', number: 8, provenance: 'designed',
    roadmapTopic: '3D visual & sensory architecture',
    title: '3D Visual Architecture: One Object',
    objective: 'Build one solid object in the space of the mind and hold it steadily from every side.',
    skill: 'Sustained mental imagery.',
    whyFollows: 'A word is one dimension of attention. An object has shape, size, colour and depth, and asks the mind to hold more at once.',
    steps: [
      'Choose a simple object, such as a sphere, cube or candle.',
      'Settle your breath and close your eyes.',
      'Build the object in the space in front of you: its shape, size and colour.',
      'Slowly turn it and see its back, top and underside.',
      'If the object fades or another thought takes its place, tap Reset.',
      'At the end of the timer, tap “Flawless” if the object held.',
    ],
    duration: '3 minutes per round', roundSeconds: 180, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'Three minutes with one clear, steady object that you can see from every side.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'You “cannot see” anything: that is common. Imagine it rather than expecting a picture.',
      'The object flickers: keep it plain and simple, then add detail later.',
      'Straining behind the eyes: relax the face and let the image arrive.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'Three-minute timer. A prompt to rotate the object at the halfway mark. Reset throughout.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 9: Sensory Architecture, a Whole Scene.',
    videos: exerciseVideos(8, '3D Visual Architecture', [
      'Imagination versus “seeing”',
      'Choosing and building your object',
      'Turning it through space',
    ], [
      'Settle',
      'Guided construction of an object',
      'Rotation and closing bell',
    ]),
  },
  {
    id: 'ex-09', kind: 'exercise', phase: 'phase1', number: 9, provenance: 'designed',
    roadmapTopic: '3D visual & sensory architecture',
    title: 'Sensory Architecture: A Whole Scene',
    objective: 'Expand from one object to a complete space, held with every sense.',
    skill: 'Multi-sensory sustained imagery.',
    whyFollows: 'You can hold one object. Now you hold a whole place at once, including touch, sound and scent, which demands broad, steady attention.',
    steps: [
      'Choose a simple, peaceful place, such as a quiet room or a shoreline.',
      'Build it around you: ground beneath you, sky or ceiling above, objects within it.',
      'Add light and temperature.',
      'Add sounds and then scents.',
      'Move through it slowly. If anything dissolves or you drift away, tap Reset.',
      'At the end of the timer, tap “Flawless” if the scene held.',
    ],
    duration: '4 minutes per round', roundSeconds: 240, roundsRequired: 10, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'Four minutes inside one stable scene, with several senses present and no wandering.',
    progression: 'Log 10 flawless rounds in a row. Any reset sends the count back to zero.',
    difficulties: [
      'Adding too much at once: add one sense at a time and let each settle.',
      'The scene collapses when you move: move slowly, as if walking through water.',
      'One sense is faint: that is normal. Hold the strongest senses first.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '10 flawless rounds in a row.',
    practiceExperience: 'Four-minute timer with soft prompts for each sense. Reset available throughout.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Exercise 10: Ten Minutes of Mental Silence.',
    videos: exerciseVideos(9, 'Sensory Architecture', [
      'From an object to a scene',
      'Building sense by sense',
      'Moving without collapse',
    ], [
      'Settle',
      'Guided scene-building',
      'Closing bell',
    ]),
  },
  {
    id: 'ex-10', kind: 'exercise', phase: 'phase1', number: 10, provenance: 'designed',
    roadmapTopic: 'Ten full minutes of complete, unbroken mental silence',
    title: 'Ten Minutes of Mental Silence',
    objective: 'Rest for ten full minutes in quiet awareness, with no thought carrying you away. This graduates you from Phase 1.',
    skill: 'Sustained, objectless attention.',
    whyFollows: 'Every earlier exercise gave attention something to hold. Here you let the object go and rest in open stillness, the foundation Phase 2 builds on.',
    steps: [
      'Settle your posture and breath, as you have practised.',
      'Begin with a few breaths, then let go of the word, the object and the scene.',
      'Rest in open, quiet awareness. When a thought appears, do not follow it.',
      'If a thought carries you away, tap Reset.',
      'Stay for the full ten minutes. At the end, tap “Flawless” only if the silence held.',
    ],
    duration: '10 minutes per round', roundSeconds: 600, roundsRequired: 3, requirement: 'streak', resetBehavior: 'strict',
    resetRule: RESET_STRICT,
    flawless: 'Ten minutes, start to finish, resting in quiet awareness, with no thought carrying you away.',
    progression: 'Log 3 flawless ten-minute rounds in a row. The count carries across days and returns to zero only on a reset.',
    difficulties: [
      'Expecting silence to be empty: thoughts may still pass. Silence here means not following them.',
      'Impatience around minute 4 or 5: notice the wish to be done, and rest anyway.',
      'Nodding off: sit tall and open your eyes slightly.',
    ],
    whenLost: WHEN_LOST_STRICT,
    completion: '3 flawless ten-minute rounds in a row. This graduates you from Phase 1.',
    practiceExperience: 'Ten-minute timer with only a faint breathing guide. Reset is always available.',
    tracking: 'Rounds attempted, flawless rounds, resets, flawless-in-a-row count, best run and training days.',
    unlocks: 'Phase 2, Module 11: Bio-Energy Sensing & Hand Sensitivity.',
    designerNote: 'DESIGN DECISION: the roadmap’s “10 flawless rounds in a row” rule is applied to Exercises 1–9. For Exercise 10 each round is a full ten minutes, so the requirement is set to 3. Change `roundsRequired` below to 10 if you want the same rule here.',
    videos: exerciseVideos(10, 'Ten Minutes of Mental Silence', [
      'What “silence” means in this course',
      'Letting go of the object',
      'Meeting impatience, drowsiness and doubt',
      'You have graduated Phase 1: what comes next',
    ], [
      'Settle',
      'A guided ten-minute silent session with a closing bell',
    ]),
  },

  // ══ PHASE 2 · APPLIED ENERGY & SUBTLE KINETIC TRAINING ═══════════════════
  // Phase 2 is taught as personal observation. Sessions are counted, resets never
  // take away progress, and every module states what is experienced, what is
  // observed, and what is hypothesis.
  {
    id: 'mod-11', kind: 'exercise', phase: 'phase2', number: 11, provenance: 'designed',
    roadmapTopic: 'Bio-energy palm sensitivity',
    title: 'Bio-Energy Sensing & Hand Sensitivity',
    objective: 'Notice subtle sensations in the hands, such as warmth, tingling or pressure, with a settled mind.',
    skill: 'Interoceptive attention: noticing fine body sensation without expecting a result.',
    whyFollows: 'Phase 1 gave you steady, silent attention. Here you turn that attention to a small, physical target: your own hands.',
    steps: [
      'Settle into silence as you did in Exercise 10.',
      'Hold your palms a few inches apart, relaxed, as if holding a ball.',
      'Rest your attention on your palms and the space between them.',
      'Notice any sensation — warmth, tingling, pressure — or none at all. Do not expect or create any.',
      'If your attention leaves your hands, tap Reset to end the session without counting it.',
      'At the end, tap “Complete session” and, if you wish, write what you noticed.',
    ],
    duration: '5 minutes per session', roundSeconds: 300, roundsRequired: 10, requirement: 'sessions', resetBehavior: 'gentle',
    resetRule: RESET_GENTLE,
    flawless: 'A session counts when you stayed with your hands for the full time, whatever you did or did not feel.',
    progression: 'Complete 10 sessions. Sessions do not need to be consecutive.',
    difficulties: [
      'Feeling nothing: this is a normal and valid result. Record it honestly.',
      'Feeling something and wondering why: warmth and tingling can come from blood flow, posture and expectation.',
      'Tense hands: shake them out first, then begin.',
    ],
    whenLost: [
      'Do not judge it. Tap Reset and begin again when ready.',
      'Shake out your hands and settle once more.',
    ],
    completion: '10 completed sessions.',
    practiceExperience: 'Five-minute timer with an optional note field after each session.',
    tracking: 'Sessions started, sessions completed, resets, optional notes and training days.',
    unlocks: 'Module 12: Mapping Palm Sensation.',
    evidence: {
      experienced: 'You may notice warmth, tingling, pressure or nothing.',
      observed: 'Your own notes over many sessions, including sessions where nothing was felt.',
      hypothesis: 'Some traditions describe such sensations as bio-energy. This course treats that as a hypothesis for you to explore, not an established fact.',
      established: 'Attention to a body part can change how strongly its sensations are noticed, and warmth and tingling have ordinary physical explanations.',
    },
    videos: exerciseVideos(11, 'Bio-Energy Sensing & Hand Sensitivity', [
      'What this module is and is not',
      'Setting up your hands',
      'Experienced, observed, hypothesised and established: how to tell them apart',
      'Keeping an honest log',
    ], [
      'Settle',
      'A guided five-minute hand-sensing session',
    ]),
  },
  {
    id: 'mod-12', kind: 'exercise', phase: 'phase2', number: 12, provenance: 'designed',
    roadmapTopic: 'Bio-energy palm sensitivity',
    title: 'Mapping Palm Sensation',
    objective: 'Refine your noticing: where in the hands do sensations appear, and how do they change over a session?',
    skill: 'Fine-grained sensory attention and honest self-observation.',
    whyFollows: 'Module 11 asked you to notice. Now you describe: where, how strong, and for how long.',
    steps: [
      'Settle and bring your palms close together, a few inches apart.',
      'Move your attention slowly across the centre of the palms, the fingertips and the space between them.',
      'Notice where any sensation is strongest, and whether it changes.',
      'Stay with it for the full session. If your attention leaves your hands, tap Reset.',
      'Tap “Complete session” and note where and how strongly you felt anything, including “nothing”.',
    ],
    duration: '5 minutes per session', roundSeconds: 300, roundsRequired: 10, requirement: 'sessions', resetBehavior: 'gentle',
    resetRule: RESET_GENTLE,
    flawless: 'A session counts when your attention stayed with your hands for the full time.',
    progression: 'Complete 10 sessions, each with an observation note if you wish.',
    difficulties: [
      'Imagining sensations: if you suspect imagination, write that down. It is useful information.',
      'Comparing with others: your experience is your own.',
    ],
    whenLost: [
      'Tap Reset without judgement and begin again.',
    ],
    completion: '10 completed sessions.',
    practiceExperience: 'Five-minute timer with a note field after each session.',
    tracking: 'Sessions started, sessions completed, resets, notes and training days.',
    unlocks: 'Module 13: Preparing the Rotor Experiment.',
    evidence: {
      experienced: 'Sensations that may vary from session to session.',
      observed: 'Your written notes, which let you compare sessions honestly.',
      hypothesis: 'That focused attention may heighten sensitivity to subtle sensation.',
      established: 'Expectation and attention influence what people report feeling. This is why the course asks for honest notes.',
    },
    videos: exerciseVideos(12, 'Mapping Palm Sensation', [
      'Describing instead of expecting',
      'Telling imagination from sensation, honestly',
    ], [
      'Settle',
      'Guided mapping session',
    ]),
  },
  {
    id: 'mod-13', kind: 'exercise', phase: 'phase2', number: 13, provenance: 'designed',
    roadmapTopic: 'Paper rotors under sealed glass enclosures',
    title: 'Preparing the Rotor Experiment: Control Sessions',
    objective: 'Set up a paper rotor under a sealed glass enclosure and learn what moves it without any intention at all.',
    skill: 'Experimental method: establishing a control before any test.',
    whyFollows: 'Before you work with focus on the rotor, you must know what the rotor does on its own. This protects you from fooling yourself.',
    steps: [
      'Make a light paper rotor and balance it on a fine pivot, following the set-up in the video.',
      'Cover it with a glass enclosure and seal it so air cannot get in.',
      'Place it on a steady surface away from windows, fans and heat sources.',
      'Sit with it for five minutes without directing any intention to it. Simply watch.',
      'Note whether it moved at all, and what else was happening: air, heat, vibration.',
      'Tap “Complete session” and record your observation.',
    ],
    duration: '5 minutes per session', roundSeconds: 300, roundsRequired: 5, requirement: 'sessions', resetBehavior: 'gentle',
    resetRule: RESET_GENTLE,
    flawless: 'A session counts when you watched the sealed rotor for the full time without directing intention to it.',
    progression: 'Complete 5 control sessions.',
    difficulties: [
      'The rotor moves on its own: that is the point. Air, warmth and vibration can move a light paper rotor even inside glass.',
      'You want to influence it: wait. Control sessions come first.',
    ],
    whenLost: [
      'Tap Reset, adjust your set-up if needed and begin a fresh session.',
    ],
    completion: '5 completed control sessions.',
    practiceExperience: 'Five-minute timer with an observation note after each session.',
    tracking: 'Control sessions started, completed, resets, notes and training days.',
    unlocks: 'Module 14: Focus-Directed Micro-Rotation.',
    evidence: {
      experienced: 'What you see the rotor do, if anything.',
      observed: 'Your notes on how the sealed rotor behaves without intention, which become your baseline.',
      hypothesis: 'None yet. This module only builds the baseline.',
      established: 'Light paper rotors respond to air currents, heat, static and vibration. A baseline is how you tell those apart from anything else.',
    },
    videos: exerciseVideos(13, 'Preparing the Rotor Experiment', [
      'Why a control comes first',
      'Building the rotor and the sealed enclosure',
      'What to record',
    ], [
      'A guided five-minute control observation',
    ]),
  },
  {
    id: 'mod-14', kind: 'exercise', phase: 'phase2', number: 14, provenance: 'designed',
    roadmapTopic: 'Focus-directed micro-rotation',
    title: 'Focus-Directed Micro-Rotation: Observation Sessions',
    objective: 'Practise sustained, single-pointed focus on the sealed rotor and record honestly what you observe, comparing it with your control sessions.',
    skill: 'Single-pointed focus applied to an external object, with careful record-keeping.',
    whyFollows: 'You now have a baseline from Module 13. You can compare focus sessions against it without fooling yourself.',
    steps: [
      'Set up the sealed rotor exactly as in Module 13.',
      'Settle into the silence of Exercise 10.',
      'Rest your gaze softly on the rotor and hold single-pointed focus on it.',
      'If your attention wanders, tap Reset to end the session without counting it.',
      'At the end, tap “Complete session” and record exactly what you saw: movement, none, and any possible cause.',
      'Alternate: after each focus session, do a control session the same day if you can.',
    ],
    duration: '10 minutes per session', roundSeconds: 600, roundsRequired: 10, requirement: 'sessions', resetBehavior: 'gentle',
    resetRule: RESET_GENTLE,
    flawless: 'A session counts when you held focus on the rotor for the full ten minutes.',
    progression: 'Complete 10 focus sessions.',
    difficulties: [
      'Seeing movement and wanting it to be intentional: compare it with your control notes first.',
      'Seeing nothing: this is a valid and common result. Record it.',
      'Tension or staring: blink normally and soften your gaze.',
    ],
    whenLost: [
      'Tap Reset without self-criticism and begin again when ready.',
    ],
    completion: '10 completed focus sessions.',
    practiceExperience: 'Ten-minute timer with an observation note. Controls are encouraged between sessions.',
    tracking: 'Focus sessions started, completed, resets, notes and training days.',
    unlocks: 'Module 15: Advanced Kinetic Projection.',
    evidence: {
      experienced: 'Your concentration, and what you see.',
      observed: 'What the rotor does, compared with your control notes.',
      hypothesis: 'Some practitioners hypothesise that focused intention may influence light objects. This course presents that as an open experiment, not a claim.',
      established: 'There is no scientific evidence that mental focus moves physical objects. Any movement should first be explained by air, heat, static or vibration.',
    },
    videos: exerciseVideos(14, 'Focus-Directed Micro-Rotation', [
      'Running the experiment honestly',
      'Comparing focus sessions with controls',
      'What to do with your results',
    ], [
      'A guided ten-minute focus session',
    ]),
  },
  {
    id: 'mod-15', kind: 'exercise', phase: 'phase2', number: 15, provenance: 'designed',
    roadmapTopic: 'Advanced kinetic projection',
    title: 'Advanced Kinetic Projection',
    objective: 'Combine steady focus, palm sensitivity and visualisation in one advanced practice, and keep recording what you observe.',
    skill: 'Integrated attention: holding focus, sensation and imagery together.',
    whyFollows: 'It draws on everything before it: silence from Phase 1, hand awareness from Modules 11–12 and observation discipline from Modules 13–14.',
    steps: [
      'Settle into silence and bring your palms into position, as in Module 11.',
      'Hold your attention on the sensations in your hands.',
      'Add a clear mental image of the sealed rotor, or another simple target, in front of your hands.',
      'Hold all three together: hands, image and silence.',
      'If your attention leaves the practice, tap Reset.',
      'Tap “Complete session” and record everything you noticed, including nothing.',
    ],
    duration: '10 minutes per session', roundSeconds: 600, roundsRequired: 10, requirement: 'sessions', resetBehavior: 'gentle',
    resetRule: RESET_GENTLE,
    flawless: 'A session counts when you held the combined practice for the full ten minutes.',
    progression: 'Complete 10 sessions.',
    difficulties: [
      'Holding too many things: drop back to hands only, then add the image again.',
      'Expecting a dramatic result: expectation distorts observation. Record honestly.',
    ],
    whenLost: [
      'Tap Reset and return to your hands only before trying again.',
    ],
    completion: '10 completed sessions, the final module currently in the course.',
    practiceExperience: 'Ten-minute timer with an observation note after each session.',
    tracking: 'Sessions started, completed, resets, notes and training days.',
    unlocks: 'This is the final module in the course so far.',
    evidence: {
      experienced: 'Your focus, sensation and imagery.',
      observed: 'Your notes, with controls where relevant.',
      hypothesis: '“Kinetic projection” is the course’s name for an experimental practice. Whether attention can affect external objects is an unproven hypothesis.',
      established: 'No scientific evidence shows that mental focus moves objects. The established benefits of this training are concentration, calm and careful self-observation.',
    },
    videos: exerciseVideos(15, 'Advanced Kinetic Projection', [
      'Combining the pieces',
      'Keeping the experiment honest',
      'Where the course goes next',
    ], [
      'A guided ten-minute integrated session',
    ]),
  },
];

module.exports = { course, phases, items };
