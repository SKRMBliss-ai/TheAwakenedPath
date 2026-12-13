// ─────────────────────────────────────────────────────────────────────────────
// THE MEDITATION COURSE: curriculum and video slots
//
// SOURCE OF TRUTH: the Google Doc "The Complete Course Roadmap" (20 tabs). Every
// item below names the tab it comes from in `sourceTab`. The instructions are the
// document's own; what was left out is only video-channel chatter (subscribe
// prompts, "drop a comment below", "shall we draft the next episode?").
//
// This file lives on the server so exercise detail is only sent to eligible,
// signed-in members.
//
// TO ADD A YOUTUBE VIDEO: find the item, then in its `videos` array paste the link
// (or the 11-character id) into `url`. Exercises have two slots, "explain" (the
// episode) and "practice" (a guided session). Everything else has one slot,
// "video". Leave `url: null` to show "Video coming soon". Then deploy:
//   firebase deploy --only functions:meditationCourse
//
// WHAT IS NOT IN THE SOURCE (and is therefore not invented):
//   • Phase 2 (Modules 11–16): the document gives titles and one-line descriptions
//     only. No scripts exist yet, so those modules are shown as "in development"
//     (`comingSoon: true`) and cannot be started.
//   • A pace floor for counting rounds (`minRoundSeconds`): the document does not
//     give one. It is a conservative anti-skipping floor chosen by the engineer.
// ─────────────────────────────────────────────────────────────────────────────

const sec = (title, ...parts) => {
  const at = parts.findIndex(Array.isArray);
  if (at < 0) return { title, paragraphs: parts, bullets: [], after: [] };
  return { title, paragraphs: parts.slice(0, at), bullets: parts[at], after: parts.slice(at + 1) };
};

const video = (title, url = null) => [{ id: 'video', title, url, durationHint: null }];
const episodeVideos = (episode, name) => [
  { id: 'explain', title: `${episode}: ${name}`, url: null, durationHint: null },
  { id: 'practice', title: `${name}: guided practice`, url: null, durationHint: null },
];

// The routine before every exercise (Day 1 to Day 7 and every Episode).
const PREP_ROUTINE = [
  'Posture: sit upright on a firm chair, spine straight and vertical, knees together, hands face-down on your knees or thighs. Close your eyes.',
  'Breathing: run your 5-5-5-5 rhythmic breathing, at least 5 cycles.',
  'Body scan: sweep the radiant white light sphere from your feet to your head until your body is relaxed and weightless.',
];

const RESET_SHARED = {
  heading: 'Restarting is not failure, it is a mental rep',
  paragraphs: [
    'Many beginners view restarting as a failure or a punishment. In the Mind Gym we view it completely differently. Just like lifting a barbell until your muscle fails is how you trigger physical growth, catching a stray thought and bringing your focus back is the exact mechanism that builds your concentration muscle.',
    'Never get angry or frustrated when you reset. Frustration is just another stray thought. When a distraction pops up, acknowledge it passively, let it drift away, reset, and resume with a calm, neutral attitude.',
  ],
  source: 'Day 3 Bootcamp Script',
};

const PHASE2_NOTE =
  'This course presents energy work as personal observation and experiment. Terms such as “etheric field”, “aura” and “psi-wheel” are the course’s own language. Sensations you notice are personal and subjective, and there is no scientific evidence that mental focus can move physical objects. Where a module involves a test, the course itself says to rule out heat and air currents with a sealed enclosure.';

const course = {
  id: 'mind_gym_meditation',
  title: 'The Meditation Course',
  subtitle: 'Train your mind like a muscle',
  intro: [
    'We hit the gym to train our bodies, build muscle, and gain physical strength. But how often do we actually train the most powerful tool we own — our mind?',
    'In this course we train our mind just like a physical muscle, following a proven, step-by-step regimen designed to clear the “monkey mind”, eliminate stress, and build single-pointed concentration.',
  ],
  philosophy:
    'There are no shortcuts. You cannot master advanced energy control if you cannot hold your attention on a single thought for 30 seconds without your phone distracting you.',
  whatItIs:
    'A complete 6-month to 1-year transformation programme paired with the Mind Gym app. It starts with a 7-day onboarding bootcamp, then Phase 1 (Exercises 1 to 10) builds core concentration, and Phase 2 turns that focus outward.',
  duration: '6 months to 1 year. Phase 1 takes 3 to 6 months for most dedicated practitioners.',
  learn: [
    'Set up a practice space and a posture you can hold',
    'Shift into deep relaxation with 5-5-5-5 breathing and a white light body scan',
    'Count backwards under strict reset rules, by ones, twos and threes',
    'Hold a single word, an image, a sensation, a scene and a sound',
    'Rest in 10 full minutes of total mental silence',
  ],
  expectations: [
    'All you need is 10 to 15 minutes a day, a straight-backed chair, and your Mind Gym app.',
    'Train at the same time and in the same dedicated chair every day.',
    'Never skip to an advanced level until your current exercise is 100% mastered.',
    'Expect resets. If you do not unlock the next exercise in your first few days, that is completely normal.',
  ],
  system: [
    { title: 'The Reset Rule', text: 'The instant a stray thought intrudes during your workout, you tap Reset.' },
    { title: 'Earn your unlocks', text: 'You cannot skip ahead. The app only unlocks the next exercise once you log 10 complete, flaw-free rounds in a row.' },
    { title: 'Track your streaks', text: 'Watch your mental stamina grow day by day as you build lifelong discipline.' },
  ],
  reset: RESET_SHARED,
  evidenceNote:
    'This course teaches concentration practices and, in Phase 2, personal observation experiments. Terms such as “brainwave state”, “thought is energy” and “etheric field” are the programme’s own teaching language. The course does not claim that brain activity is measured or controlled, or that attention can physically move objects. Sensations you notice are personal, subjective experience.',
};

const phases = [
  {
    id: 'welcome', order: 0, kicker: 'Begin here', title: 'Welcome & How It Works',
    blurb: 'Why we train the mind, the two-phase roadmap, and the three rules the whole programme runs on.',
  },
  {
    id: 'foundations', order: 1, kicker: 'Your daily routine', title: 'The Practice Routine',
    blurb: 'The posture, breathing and body scan you do before every exercise.',
  },
  {
    id: 'bootcamp', order: 2, kicker: 'Week 1', title: 'The 7-Day Mind Gym Bootcamp',
    blurb: 'Your onboarding: seven days to build the routine, learn the Reset Rule and launch Exercise 1.',
  },
  {
    id: 'phase1', order: 3, kicker: 'Phase 1 · Exercises 1–10', title: 'Core Concentration',
    blurb: 'Build your baseline mental stamina: mental arithmetic and state control, single-word focus, multi-sensory and dynamic visual reconstruction, auditory isolation, and finally 10 full minutes of total vacancy of mind. 3 to 6 months for most dedicated practitioners.',
  },
  {
    id: 'phase2', order: 4, kicker: 'Phase 2 · Modules 11–16', title: 'Applied Energy & Subtle Kinetic Training',
    blurb: 'Once you unlock Exercise 10 and graduate from Phase 1, the course turns from internal focus to external energy work. Six modules are planned; their scripts are still being written.',
  },
];

// ═════════════════════════════════════════════════════════════════════════════
const items = [
  // ── WELCOME ───────────────────────────────────────────────────────────────
  {
    id: 'lesson-welcome', kind: 'lesson', phase: 'welcome', number: null, label: 'Welcome', provenance: 'source', sourceTab: 'Intro',
    title: 'Welcome: Train Your Mind Like a Muscle',
    objective: 'Understand what this course is, who it is for and where it leads.',
    sections: [
      sec('Why train the mind', 'We hit the gym to train our bodies, build muscle, and gain physical strength. But how often do we actually train the most powerful tool we own — our mind?', 'In this course, we are going to train our mind just like a physical muscle. Over this series, we follow a proven, step-by-step regimen designed to clear the “monkey mind”, eliminate stress, and build single-pointed concentration.'),
      sec('One foundation, whatever your goal', 'Our core training manual includes concepts from mental power research, including telekinesis, the ability to influence energy and matter with the mind. But whether your goal is physical energy control, deep stress relief, sharper focus at work, or mastering meditation, the foundational exercise is identical: total mastery over your focus.'),
      sec('There are no shortcuts', 'Thought is energy. When your thoughts are scattered, your energy is diluted. When you condense that energy into a single-pointed focus, you unlock levels of concentration and mental clarity that most people think are impossible.', 'But here is the truth: there are no shortcuts. You cannot master advanced energy control if you cannot hold your attention on a single thought for 30 seconds without your phone distracting you. That is why this is a complete 6-month to 1-year transformation program, paired directly with the Mind Gym app.'),
      sec('A real path', 'This isn’t a quick 5-minute life hack. This is a real, disciplined mental conditioning path for anyone serious about discovering what their mind can truly achieve. Take your seat for Day 1 today. Your mind is a muscle. It’s time to put it in the gym.'),
    ],
    framingNote: 'Phrases such as “thought is energy” are the programme’s teaching framing, not measured or established facts.',
    completion: 'Read the lesson, then tap “I’m ready to begin”.',
    videos: video('Welcome: Train Your Mind Like a Muscle (channel trailer)'),
  },
  {
    id: 'lesson-roadmap', kind: 'lesson', phase: 'welcome', number: null, label: 'Roadmap', provenance: 'source', sourceTab: 'Intro; The Complete Course Roadmap',
    title: 'Your Roadmap: Two Phases',
    objective: 'See the whole journey before you begin.',
    sections: [
      sec('Phase 1: Core Concentration (Exercises 1 to 10)', 'We start by building your baseline mental stamina. You will master brainwave state control, backward counting under strict reset rules, single-word focus, 3D visual and sensory architecture, and finally 10 full minutes of complete, unbroken mental silence.', [
        'Exercises 1 to 3: Mental arithmetic and state control (counting by 1s, 2s and 3s)',
        'Exercise 4: Single-word focus and total thought lockdown',
        'Exercises 5 to 8: Multi-sensory and dynamic visual reconstruction (static, tactile, 3D rotation, full environments)',
        'Exercise 9: Pure auditory isolation (the ticking clock)',
        'Exercise 10: Total vacancy of mind (10 minutes of complete, unbroken mental silence)',
        'Timeline for Phase 1: 3 to 6 months for most dedicated practitioners.',
      ]),
      sec('Phase 2: Applied Energy & Subtle Kinetic Training (Modules 11 onward)', 'Once you graduate from Phase 1, the course transitions from internal focus into external energy work: bio-energy palm sensitivity, focus-directed micro-rotation with paper rotors under sealed glass enclosures, and advanced kinetic projection.', 'Six modules are planned. Their scripts are still being written.'),
    ],
    completion: 'Read the roadmap, then tap “Show me the path”.',
    videos: video('Your Roadmap: Two Phases'),
  },
  {
    id: 'lesson-system', kind: 'lesson', phase: 'welcome', number: null, label: 'The system', provenance: 'source', sourceTab: 'Intro; Script 2: The 7-Day Mind Gym Bootcamp & Progression System',
    title: 'The Mind Gym System: Reset, Unlock, Streak',
    objective: 'Learn the locking and unlocking progression system that runs the whole programme.',
    sections: [
      sec('The three rules', [
        'The Reset Rule: the instant a stray thought intrudes during your workout, you tap Reset.',
        'Earn your unlocks: you cannot skip ahead. The app only unlocks the next exercise once you log 10 complete, flaw-free rounds in a row.',
        'Track your streaks: watch your mental stamina grow day by day as you build lifelong discipline.',
      ]),
      sec('Why Exercises 2 to 10 start locked', 'Our core training framework relies on one non-negotiable rule: there are no shortcuts to mind mastery. It is counterproductive to jump to advanced levels until your current level is 100% mastered.'),
      sec('How it works for Exercise 1: counting backwards from 100 to 0', [
        'The reps: sit upright in your chair, complete your deep physical relaxation, close your eyes, and count backwards in your mind from 100 down to 0.',
        'The Reset Rule: if a stray thought distracts you, or if you skip or miss a single number, you do not guess or keep going. You immediately reset to 100 and start over.',
        'The unlock benchmark: to unlock Exercise 2, you must log 10 complete, flaw-free rounds in a row.',
      ], 'If you do not unlock Exercise 2 in your first few days, that is completely normal. Building mental discipline takes daily practice, and every single rep builds your focus muscle.'),
      sec('All you need', 'Ten to fifteen minutes a day, a straight-backed chair, and your Mind Gym app.'),
    ],
    completion: 'Read the three rules, then tap “I understand the rules”.',
    videos: video('The Mind Gym System: Reset, Unlock, Streak'),
  },

  // ── FOUNDATIONS (the routine before every exercise) ───────────────────────
  {
    id: 'practice-posture', kind: 'practice', phase: 'foundations', number: null, label: 'Practice', provenance: 'source', sourceTab: 'Day 1 Bootcamp Script (Part 1)',
    title: 'Setting Up Your Space & Posture',
    objective: 'Choose a private space and establish your posture, known as an Asana.',
    sections: [
      sec('Your space', 'Choose a private space where you will not be disturbed by anyone. Inform your family or housemates that when you are in this space, your time is reserved for your practice. Over time, your subconscious mind will associate this room with deep focus and automatically place you in the right state of mind the moment you enter. You can even use a specific fragrance, like incense, to signal to your brain that it is time to train.'),
      sec('Your posture (Asana)', [
        'The chair: sit on a firm chair or stool.',
        'The spine: keep your spine erect and straight, without leaning against the backrest.',
        'The legs and hands: keep your knees together, and place your hands flat, face-down on your knees or thighs.',
        'The eyes: close your eyes and keep them closed throughout the routine.',
      ]),
    ],
    completion: 'Read the practice, then tap “My space is ready”.',
    videos: video('Setting Up Your Space & Posture'),
  },
  {
    id: 'practice-breathing', kind: 'practice', phase: 'foundations', number: null, label: 'Practice', provenance: 'source', sourceTab: 'Day 1 Bootcamp Script (Part 2); Day 2 Bootcamp Script (Part 2)',
    title: '5-5-5-5 Rhythmic Breathing',
    objective: 'Shift your body into deep physical relaxation with a 5-5-5-5 rhythmic count, using your full diaphragm.',
    sections: [
      sec('The count', 'Breathe using your full diaphragm, drawing air deep from your stomach up to your chest (expand your stomach first, then your chest).', [
        'Inhale (count 1-2-3-4-5): breathe in slowly through your nose. Visualize a bright, radiant, sparkling white light entering not just your nose, but the pores of your skin and every cell in your body, filling you with relaxing energy.',
        'Hold (count 1-2-3-4-5): pause your breath and feel this sparkling white light bathing your entire body from head to toe.',
        'Exhale (count 1-2-3-4-5): exhale slowly. Visualize your breath as a dark grey color, releasing all stress, negativity, and stored tension out of your body.',
        'Pause (count 1-2-3-4-5): rest quietly before your next breath.',
      ]),
      sec('How many', 'Repeat this entire cycle at least 5 times until you feel refreshed and positive.'),
    ],
    framingNote: 'The course describes this as shifting from the normal waking state (Beta) toward calm Alpha and Theta states. That is the programme’s teaching language; brain activity is not measured.',
    completion: 'Read the practice, then tap “I know the rhythm”.',
    videos: video('5-5-5-5 Rhythmic Breathing'),
  },
  {
    id: 'practice-bodyscan', kind: 'practice', phase: 'foundations', number: null, label: 'Practice', provenance: 'source', sourceTab: 'Tab 20 (Part 3, Stage 2); Day 1 Bootcamp Script (Part 3)',
    title: 'The Progressive Sphere of Radiant White Light',
    objective: 'Release every last bit of physical tension with a progressive, active relaxation from your feet to the crown of your head.',
    sections: [
      sec('When', 'Immediately after your 5-5-5-5 breathing, while retaining your relaxed feelings, begin the phase of progressive active relaxation, starting at your feet and finishing at the crown of your head.'),
      sec('1. Creation and placement of the sphere', 'Close your eyes and imagine, as vividly and as brightly as you possibly can, a large sphere of bright, glowing, radiant white light positioned just beneath your feet. Summon as much imagination as you can to make this sphere as bright, glowing, and radiant as possible, as bright or even brighter than the sun on a clear summer’s day. Feel its pure, energizing warmth hovering just inches below your soles.'),
      sec('2. Both feet, toes and ankles', 'Imagine this sphere of radiant light moving gradually upward, first encompassing both of your feet completely. Feel the warm glow around the entire area of your feet, your toes, and your ankles. Feel all remaining tension draining quickly away from your feet as they become deeply, completely relaxed. Hold this visualization vividly until all remaining tension dissipates. Do not move forward until you know this area is totally relaxed.'),
      sec('3. The calves', 'Imagine the sphere moving slowly up your legs to the area of your calves. Feel your calf muscles completely bathed in this bright, glowing, Universal light. Allow the sphere to rest in this position until both of your calves are completely free of all tension and completely relaxed.'),
      sec('4. The thighs', 'Imagine the white sphere moving still further up your legs until reaching your thighs. Notice that the sphere of light can easily expand as much as it needs to in order to fully encompass any area of your body at will. Allow both of your thighs to bathe and relax completely in the glowing, radiant white energy. Hold the sphere here until you know, beyond any doubt, that all tension has fully dissipated.'),
      sec('5. Hips, buttocks, stomach and lower back', 'Repeat this process as the sphere travels further up your body. First let it reach your hips and buttocks. Then guide it upward to encompass your stomach and lower back areas. Feel the warm light permeating deep into your abdomen and spinal base, leaving each area fully relaxed as it ascends.'),
      sec('6. Chest, upper back, arms and shoulders', 'Allow the sphere to expand further upward, encompassing your chest, your upper back, your arms, and your shoulders. Keep your arms resting straight by your sides, allowing the sphere to completely envelop the entire trunk of your body and both arms as it makes its way up, leaving every muscle completely relaxed.'),
      sec('7. The neck (extra tension release)', 'The sphere now reaches your neck. Allow it to bathe your neck area for longer, taking as much time as necessary for all stored tension to release. The neck accumulates a considerable amount of stress, so provide the time required for every bit of tightness to dissipate completely, ensuring your neck is as relaxed as your lower body.'),
      sec('8. Head and facial muscles', 'Finally, the sphere reaches your head. Allow it to hover around your head while all tension completely dissipates from your facial muscles, jaw, forehead, and skull. Feel every muscle in your head soften until it is totally and completely relaxed.'),
      sec('9. Crown into the infinite Universe', 'Once all the muscles in your head feel totally relaxed, imagine the radiant, glowing white sphere of light traveling to the very top of your head, and then continuing onward, expanding out into the infinite Universe.'),
      sec('10. Bathing in total relaxation', 'Take time to bathe in this extremely pleasant feeling of deep, full-body relaxation. Feel how blissful it is to have removed all of that stored tension, stress, and negative energy from your entire body. Stay in this state of deep physical and mental relaxation for as long as you wish. When you are ready, offer your sincere thanks to the Universe for your experience, slowly open your eyes, take a few moments to adjust, and prepare to begin your daily focus exercise.', 'During your daily workout you will sweep the sphere from feet to head until your body feels completely weightless.'),
    ],
    completion: 'Read the practice, then tap “I know the body scan”.',
    videos: video('The Progressive Sphere of Radiant White Light (guided)', 'https://youtu.be/oj75UIaNKq4'),
  },

  // ── 7-DAY BOOTCAMP ────────────────────────────────────────────────────────
  {
    id: 'day-1', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 1', provenance: 'source', sourceTab: 'Day 1 Bootcamp Script', relatedExercise: 'ex-01',
    title: 'Space Setup, Posture & Deep Relaxation',
    objective: 'Build your foundation: set up your practice space, master your posture, and learn to lower your brainwave frequency from the normal waking state into deep relaxation.',
    sections: [
      sec('Part 1: Setting up your space and posture', 'Choose a private space where you will not be disturbed. Establish your posture (Asana): a firm chair, spine erect and straight without leaning on the backrest, knees together, hands flat and face-down on your knees or thighs, eyes closed throughout.'),
      sec('Part 2: 5-5-5-5 rhythmic breathing', 'Follow a 5-5-5-5 rhythmic count using your full diaphragm. Inhale 5 (bright white light into every cell), hold 5, exhale 5 (dark grey tension leaving), pause 5. Repeat the cycle at least 5 times until you feel refreshed and positive.'),
      sec('Part 3: The progressive white light body scan', 'Move a glowing sphere of white light from beneath your feet up through your feet and ankles (do not move forward until your feet are 100% relaxed), calves, thighs, hips and buttocks, lower back and stomach, chest, back and shoulders. Pause at your neck for extra time. Finally bring the sphere over your head and face until every part of your body feels blissful and weightless, and let it travel up through the top of your head out into the Universe.'),
      sec('Part 4: Launching Exercise 1 and the unlock challenge', 'Now that your body is fully relaxed and your mind is quiet, begin your first concentration workout, Exercise 1.', [
        'The goal: count backwards in your head from 100 down to 0.',
        'The Reset Rule: if a single stray thought intrudes, or if you skip a number, immediately return to 100 and start over.',
        'The unlock benchmark: complete 10 consecutive, flaw-free rounds to unlock Exercise 2.',
        'Log your initial reps and daily streak inside the app today.',
      ], 'Remember: there are no shortcuts in the Mind Gym. Every rep strengthens your focus muscle.'),
    ],
    completion: 'Complete today’s routine and your first Exercise 1 reps, then tap “Day 1 done”.',
    videos: video('Day 1 Bootcamp: Space Setup, Posture & Deep Relaxation'),
  },
  {
    id: 'day-2', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 2', provenance: 'source', sourceTab: 'Day 2 Bootcamp Script', relatedExercise: 'ex-01',
    title: 'The Deep Relaxation & Brainwave Shift',
    objective: 'Focus on the engine behind all mental focus: shifting your brainwaves into deep physical relaxation.',
    sections: [
      sec('Why it matters', 'Before you can sharpen your focus like a needle, your body must be completely still, and your brain must slow down from the normal waking state (Beta) into the deeply calm, receptive states of Alpha and Theta.'),
      sec('Part 1: Establishing the anchor', [
        'Align your spine so it is completely vertical. Do not lean back against the chair.',
        'Rest your hands comfortably face-down on your knees or thighs.',
        'Close your eyes, leave the outside world behind, and bring your full awareness inward.',
      ]),
      sec('Part 2: 5-5-5-5 rhythmic breathing (5 cycles)', 'Run through 5 complete cycles. Expand your stomach first, then your chest: inhale 5 with glowing white light entering through your nose and skin, hold 5 feeling it bathe your whole body, exhale 5 as dark grey mist carrying away stress, fatigue and tension, pause 5 in complete stillness.'),
      sec('Part 3: Guided progressive body scan', [
        'Feet and calves: a brilliant sphere of white light under your feet, up over your toes, soles, ankles and calves. Do not move the light upward until your lower legs are 100% heavy and relaxed.',
        'Thighs and hips: guide the sphere into your thighs, hips and lower abdomen. Feel all remaining tightness dissolve.',
        'Chest and spine: up through your stomach, lower back, chest and shoulder blades. Feel your breathing open up naturally.',
        'Neck and shoulders: pause where most day-to-day stress collects. Let the light soak into these muscles until they melt completely.',
        'Head and mind: up over your jaw, face, eyes and scalp. Your whole physical body now feels completely weightless, bathed in radiant light.',
      ]),
      sec('Part 4: Transition to Exercise 1 and tracking reps', 'Your body is deeply relaxed and your mind is in the optimal Alpha state. Transition directly into your Exercise 1 workout.', [
        'In your mind, count backwards from 100 down to 0.',
        'The Reset Rule: the moment a stray thought pops in or a number is skipped, immediately restart at 100.',
        'Open your Mind Gym app, start your 10-minute timer, and log your streak attempts.',
      ], 'Every time you reset to 100 without getting frustrated, you are doing a mental rep that strengthens your focus muscle.'),
    ],
    framingNote: 'Alpha, Beta and Theta are the programme’s teaching terms for relaxed and waking states. Brain activity is not measured by this course.',
    completion: 'Complete today’s routine and Exercise 1 reps, then tap “Day 2 done”.',
    videos: video('Day 2 Bootcamp: The Deep Relaxation & Brainwave Shift'),
  },
  {
    id: 'day-3', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 3', provenance: 'source', sourceTab: 'Day 3 Bootcamp Script', relatedExercise: 'ex-01',
    title: 'Taming the “Monkey Mind” & Mastering the Reset Rule',
    objective: 'Learn to tame the monkey mind and master the Reset Rule without getting frustrated.',
    sections: [
      sec('Part 1: Understanding the “monkey mind”', 'In ancient mental training traditions, an untrained mind is often compared to a restless monkey, constantly jumping from branch to branch, thought to thought. When you sit down to focus, your mind is not used to being still. The moment you try to count from 100 to 0, your subconscious starts throwing stray thoughts at you to break your focus.', 'Thought is energy. If your thoughts are scattered across ten different topics, your mental energy is diluted. To sharpen your focus like a needle, you have to condition that monkey mind to sit quietly.'),
      sec('Part 2: The Mind Gym Reset Rule', 'In Exercise 1 the rule is strict: the moment a stray thought intrudes, or if you miss or skip a single number, you must immediately return to 100 and start over.', [
        'Restarting is NOT failure. It is a mental rep.',
        'Just like lifting a barbell until your muscle fails is how you trigger physical growth, catching a stray thought and bringing your focus back to 100 is the exact mechanism that builds your concentration muscle.',
        'Never get angry or frustrated when you reset. Frustration is just another stray thought. Acknowledge the distraction passively, let it drift away, reset to 100, and resume counting with a calm, neutral attitude.',
      ]),
      sec('Part 3: Guided practice session (Day 3 workout)', [
        'Posture check: sit up straight, spine vertical, knees together, hands resting face-down on your thighs. Close your eyes.',
        'Quick relaxation: take 3 deep 5-5-5-5 breaths, inhaling radiant white light, holding, exhaling grey tension, and pausing. Run a swift white light scan from your feet to your head.',
        'Exercise 1 focus: begin counting backwards from 100 to 0 in your mind.',
        'Apply the reset protocol: the second a distraction appears, smile inwardly, say “reset”, go back to 100, and continue.',
      ]),
      sec('Part 4: Logging your progress in the app', 'Set your timer for 10 minutes. Log how many clean numbers you reached before your first reset, and log your highest streak of consecutive rounds today. You are working toward 10 flaw-free rounds in a row to unlock Exercise 2.'),
    ],
    framingNote: '“Thought is energy” is the programme’s teaching framing, not a measured or established fact.',
    completion: 'Complete today’s workout, then tap “Day 3 done”.',
    videos: video('Day 3 Bootcamp: Taming the “Monkey Mind” & Mastering the Reset Rule'),
  },
  {
    id: 'day-4', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 4', provenance: 'source', sourceTab: 'Day 4 of the Mind Gym Bootcamp', relatedExercise: 'ex-01',
    title: 'Extending Focus Time & Building Mental Stamina',
    objective: 'Build mental stamina: keep your mind anchored as focus fatigue sets in, and stretch your focus time without losing quality.',
    sections: [
      sec('Part 1: The progression of mental endurance', 'When starting out, your initial target is at least 10 minutes per day of dedicated concentration practice. As your focus muscle grows stronger, you gradually expand this up to 30 minutes or more daily.', 'Why not jump straight to an hour? Forcing your mind past its current limit leads to sloppy focus, broken posture, and frustration. In the Mind Gym, quality of focus always beats quantity of minutes: 10 minutes of crisp, single-pointed attention is far better than 30 minutes of slouching and mind-wandering.'),
      sec('Part 2: Managing focus fatigue', 'Common signals of mental fatigue:', [
        'Physical restlessness: a sudden urge to fidget, scratch an itch, or shift position. Maintain your erect posture. Do not lean back or collapse your spine.',
        'Impatience: a thought telling you, “You’ve probably done 10 minutes by now, just open your eyes.”',
        'Fuzzy counting: numbers starting to blur together during Exercise 1.',
        'When you notice these signals, treat them as extra weight on the barbell. Take one quiet breath, reaffirm your intention to stay focused, and keep counting backwards from 100.',
      ]),
      sec('Part 3: Guided practice session (Day 4 workout)', [
        'Posture: sit upright, spine straight, knees together, hands face-down on your thighs. Close your eyes.',
        'Breathing: run your 5-5-5-5 rhythmic cycles.',
        'Body scan: sweep the radiant white light from your feet up to your head until your body is weightless and totally relaxed.',
        'Exercise 1 focus: begin counting from 100 down to 0. Whenever a stray thought enters or a number slips, calmly reset to 100 without frustration.',
      ]),
      sec('Part 4: Logging progress in the app', 'Set your timer for today’s session. Try pushing your practice time by just a couple of minutes if you feel strong. Log your highest clean count and your streak attempts.'),
    ],
    completion: 'Complete today’s workout, then tap “Day 4 done”.',
    videos: video('Day 4 Bootcamp: Extending Focus Time & Building Mental Stamina'),
  },
  {
    id: 'day-5', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 5', provenance: 'source', sourceTab: 'Day 5 Bootcamp Script', relatedExercise: 'ex-01',
    title: 'Off-Chair Mind Training & Daily Thought Control',
    objective: 'Take your training out of the chair and into the real world.',
    sections: [
      sec('Part 1: Why sit-down practice isn’t enough', 'If you train single-pointed concentration for 10 minutes in your chair, but spend the rest of your day letting your mind wander aimlessly through five hundred different thoughts, your focus muscle remains weak. Focused thought is focused energy, while scattered, random thoughts dilute your mental power. To master your mind, you must learn to control your thought processes throughout your entire day.'),
      sec('Part 2: The single-task focus protocol', 'Practice 100% single-task focus during routine daily activities:', [
        'Driving: focus exclusively on the act of driving: the road, your hands on the wheel, the sounds around you. The moment your mind drifts, catch yourself and bring your focus back to the road.',
        'Cooking or eating: pay complete attention to the knife cutting the vegetables, the aroma of the food, and the texture of each bite.',
        'Working or studying: give your full, undivided awareness to the specific email or document in front of you, without checking social media or toggling between open tabs.',
        'Whenever you catch your mind wandering, bring it back quietly, without frustration. Every time you catch a wandering thought during the day, you are logging a bonus mental rep.',
      ]),
      sec('Part 3: Guided practice session (Day 5 workout)', [
        'Posture: sit upright, spine straight, knees together, hands face-down on your thighs. Close your eyes.',
        'Relaxation: run your 5-5-5-5 rhythmic breaths and sweep the radiant white light from your feet up to your head.',
        'Exercise 1 focus: begin counting backwards from 100 down to 0. Apply the Reset Rule instantly whenever a stray thought intrudes.',
      ]),
      sec('Part 4: Logging off-chair reps in the app', 'Set your 10-minute timer for your sit-down session. Today you will also see Off-Chair Micro-Habits in your daily log. Pick two everyday activities, like walking to your car or washing dishes, and log them when you complete them with 100% single-task focus.'),
    ],
    completion: 'Complete today’s workout, then tap “Day 5 done”.',
    videos: video('Day 5 Bootcamp: Off-Chair Mind Training & Daily Thought Control'),
  },
  {
    id: 'day-6', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 6', provenance: 'source', sourceTab: 'Day 6 Bootcamp Script', relatedExercise: 'ex-01',
    title: 'Pushing Your Streak & Eliminating Subtle Distractions',
    objective: 'Take your focus to peak sharpness by eliminating subtle distractions and pushing for your highest clean streak yet in Exercise 1.',
    sections: [
      sec('Part 1: Spotting the “subtle” distractions', 'In your first days, distractions were obvious. As your focus muscle gets stronger they become much more subtle. Watch out for three sneaky focus-breakers:', [
        'Subtle eye movements: twitching or rolling your eyes behind your closed eyelids as you count. Keep your visual focus completely still, as if gazing into a calm, dark pool.',
        'Internal commentary: catching yourself thinking, “Wow, I’m doing really well on this count!” That thought about the counting is itself a distraction. Return strictly to the numbers.',
        'Micro-slouching: allowing your chin to dip forward or your lower back to soften as you relax. Deep relaxation requires an upright, active spine.',
      ]),
      sec('Part 2: The “peak focus” mindset', 'Thought is energy. When your attention is 100% locked onto a single target without a single micro-fidget or side thought, your mental energy becomes concentrated like a laser beam. Today’s goal is not just to get through 10 minutes. It is to execute your cleanest, most disciplined reps yet. If you have to reset, do it instantly, smile inwardly, and lock back in.'),
      sec('Part 3: Guided practice session (Day 6 workout)', [
        'Posture alignment: firm chair, spine straight and vertical, knees together, hands face-down on your knees or thighs. Close your eyes.',
        'Rhythmic breathing: 5 complete cycles of the 5-5-5-5 rhythm.',
        'Progressive body scan: sweep the bright white sphere from your feet to your head until your body feels completely weightless and tranquil.',
        'Exercise 1 lock-in: count backwards from 100 down to 0. Maintain zero tolerance for subtle distractions and reset immediately if your focus drifts.',
      ]),
      sec('Part 4: Logging progress in the app', 'Set your 10-minute workout timer and log your highest streak count for today. Every single clean round logged brings you closer to the 10-round milestone needed to unlock Exercise 2.'),
    ],
    framingNote: '“Thought is energy” is the programme’s teaching framing, not a measured or established fact.',
    completion: 'Complete today’s workout, then tap “Day 6 done”.',
    videos: video('Day 6 Bootcamp: Pushing Your Streak & Eliminating Subtle Distractions'),
  },
  {
    id: 'day-7', kind: 'lesson', phase: 'bootcamp', number: null, label: 'Day 7', provenance: 'source', sourceTab: 'Day 7 Bootcamp Script', relatedExercise: 'ex-01',
    title: 'Graduation Check-In & Your Long-Term Practice',
    objective: 'Assess your Exercise 1 progress and set up your long-term daily workout routine.',
    sections: [
      sec('Part 1: The unlock assessment (Exercise 1 check-in)', 'To unlock Exercise 2 (Counting Backwards by Twos) you must log 10 complete, flaw-free rounds in a row of Exercise 1, without a single distraction or missed number. Open the app and review your stats:', [
        'If you earned your 10-in-a-row unlock: Exercise 2 is now unlocked. Starting tomorrow, your daily workout steps up to counting backwards from 100 in steps of two (100, 98, 96, 94… down to 0).',
        'If Exercise 2 is still locked: that is 100% normal and expected. For most practitioners, mastering Exercise 1 takes several days or even weeks of consistent daily practice. Keep your daily streak alive and keep laying those focus reps.',
      ]),
      sec('Part 2: Establishing your daily 10 to 30 minute routine', [
        'Keep your practice time reserved: train at the same time and in the same dedicated chair every single day.',
        'Follow the sequence: never skip to an advanced level until your current exercise is 100% mastered.',
        'Expand your workout duration: as your focus muscle grows stronger, gradually increase your session time from 10 minutes up to 30 minutes daily.',
        'Track your streaks: keep logging your sessions inside the app to maintain momentum.',
      ]),
      sec('Part 3: What lies ahead', [
        'Exercises 2 and 3: advanced backward counting by twos and threes.',
        'Exercise 4: single-word mental repetition and total thought lockdown.',
        'Exercises 5 to 8: deep sensory examination and multi-sensory mental visualization.',
        'Exercise 9: auditory visualization (recreating the ticking clock).',
        'Exercise 10: Total Vacancy of Mind, keeping your consciousness completely clear of all thoughts for 10 full minutes.',
        'Beyond the concentration exercises: general meditation and applied energy focus, including psi-wheels and telekinesis preparation.',
      ]),
      sec('Part 4: Final guided practice', [
        'Posture: sit upright, spine straight, knees together, hands face-down on your thighs. Close your eyes.',
        'Relaxation: run your 5-5-5-5 rhythmic breaths and sweep the radiant white light sphere from your feet up to your head.',
        'Lock in: start your app timer for 10 minutes and execute your cleanest Exercise 1 reps of the week.',
      ]),
    ],
    completion: 'Complete the check-in and your final workout, then tap “Bootcamp complete”.',
    videos: video('Day 7 Bootcamp: Graduation Check-In & Your Long-Term Practice'),
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// PHASE 1: CORE CONCENTRATION (Exercises 1 to 10)
//
// Round model, from the scripts:
//   roundKind 'count'   Exercises 1–3: a round is ONE complete countdown, repeated
//                       within a 10-minute app session. Reset → back to 100.
//   roundKind 'session' Exercises 4–10: a round is ONE full 10-minute session.
// Every exercise unlocks the next after 10 consecutive flaw-free rounds.
// ═════════════════════════════════════════════════════════════════════════════
const exercise = (e) => ({
  kind: 'exercise', phase: 'phase1', provenance: 'source', requirement: 'streak', resetBehavior: 'strict',
  roundsRequired: 10, sessionSeconds: 600, preparation: PREP_ROUTINE, ...e,
});

items.push(
  exercise({
    id: 'ex-01', number: 1, episode: 'Day 1 to Day 7', sourceTab: 'Script 2; Day 1–7 Bootcamp Scripts',
    title: 'Counting Backwards from 100 to 0',
    objective: 'Count backwards in your head from 100 down to 0, under the Reset Rule.',
    roundKind: 'count', minRoundSeconds: 45, roundUnit: 'count',
    sections: [
      sec('How it works', 'Sit upright in your chair, complete your deep physical relaxation, close your eyes, and count backwards in your mind from 100 down to 0. Counting from 100 to 0 becomes rhythmic quite quickly.'),
      sec('The 10-minute session', 'Open your Mind Gym app, start your 10-minute timer, and log your streak attempts. Log how many clean numbers you reached before your first reset, and your highest streak of consecutive rounds.'),
    ],
    steps: [
      'Complete your posture, 5-5-5-5 breathing and white light body scan.',
      'Close your eyes and count backwards in your mind from 100 down to 0.',
      'When you reach 0 with no slip, log it as a flawless round and start again from 100.',
    ],
    resetRule: 'If a stray thought distracts you, or if you skip or miss a single number, you do not guess or keep going. You immediately reset to 100 and start over.',
    unlockBenchmark: 'Log 10 complete, flaw-free rounds in a row to unlock Exercise 2.',
    tips: [
      'If a stray thought intrudes, smile inwardly, say “reset”, go back to 100, and continue.',
      'Watch for fatigue signals: restlessness, impatience (“you’ve probably done 10 minutes”), and fuzzy counting. Treat them as extra weight on the barbell.',
      'Subtle distractions: eye movements behind closed lids, internal commentary (“I’m doing well!”), and micro-slouching.',
    ],
    completion: '10 complete, flaw-free rounds in a row.',
    unlocks: 'Exercise 2: Counting Backwards by Twos.',
    videos: [
      { id: 'explain', title: 'Exercise 1: Counting Backwards from 100 to 0', url: null, durationHint: null },
      { id: 'practice', title: 'Exercise 1: guided practice', url: null, durationHint: null },
    ],
  }),
  exercise({
    id: 'ex-02', number: 2, episode: 'Episode 8', sourceTab: 'Episode 8 - execise 2',
    title: 'Counting Backwards by Twos',
    objective: 'Count backwards in steps of two: 100, 98, 96, 94, 92… all the way down to 0.',
    roundKind: 'count', minRoundSeconds: 30, roundUnit: 'count',
    sections: [
      sec('What changes in Exercise 2', 'In Exercise 1, counting from 100 to 0 becomes rhythmic quite quickly. In Exercise 2 we double the mental resistance by counting backwards in steps of two.'),
      sec('Why this exercise is effective', [
        'Higher cognitive load: it forces your analytical brain to stay actively engaged so your mind cannot slip into autopilot.',
        'Testing relaxation under strain: the challenge is doing basic mental math while maintaining total physical relaxation and an Alpha brainwave state. If you tense up your shoulders or jaw to calculate the next number, you break the state.',
      ]),
      sec('If you hit your first focus plateau', 'Many practitioners get stuck on Exercise 1 or 2 for a week or more, getting frustrated because they keep resetting around number 40 or 30. Three golden rules:', [
        'Decouple resetting from frustration: the moment you feel annoyed by a reset, that emotional reaction is the distraction breaking your focus. Smile, take one calm breath, and return to 100 with complete neutrality.',
        'Watch for micro-tension: as the math gets harder, check your body. Is your forehead furrowing? Are your hands clenching? Keep your face smooth and your body weightless.',
        'Use off-chair reps: if you are stuck, spend extra effort doing single-task focus during your daily chores to prime your brain for your sit-down session.',
      ]),
    ],
    steps: [
      'Sit upright, complete your 5-5-5-5 breathing and progressive white light body scan.',
      'Close your eyes and count backwards by twos from 100 to 0.',
      'Set your 10-minute timer in the app and log your clean reps.',
    ],
    resetRule: 'If you miss a number, hesitate too long, or let a stray thought enter, immediately reset to 100 and restart.',
    unlockBenchmark: 'Log 10 complete, flaw-free rounds in a row in the app to unlock Exercise 3.',
    tips: [],
    completion: '10 complete, flaw-free rounds in a row.',
    unlocks: 'Exercise 3: Counting Backwards by Threes.',
    videos: episodeVideos('Episode 8', 'Exercise 2: Counting Backwards by Twos'),
  }),
  exercise({
    id: 'ex-03', number: 3, episode: 'Episode 9', sourceTab: 'Episode 9 Script: Exercise 3 (Counting by 3s)',
    title: 'Counting Backwards by Threes',
    objective: 'Count backwards in odd increments of three: 100, 97, 94, 91, 88, 85, 82… all the way down to 1.',
    roundKind: 'count', minRoundSeconds: 25, roundUnit: 'count',
    sections: [
      sec('What makes it a step up', 'Subtracting threes is not as automatic as counting by ones or twos, so your brain has to work harder. This introduces two key mental challenges:', [
        'Mathematical strain: because subtracting threes isn’t as automatic, your brain works harder.',
        'The tension trap: when the math gets harder, your subconscious instinct is to tense your facial muscles, furrow your brow, or hold your breath.',
      ]),
      sec('The goal', 'Perform the calculation while maintaining 100% physical relaxation and staying in your calm Alpha state. If your forehead twitches or your shoulders tighten to find “91”, take a breath and soften your muscles without breaking your count.'),
    ],
    steps: [
      'Sit upright with your erect spine, knees together, and hands face-down. Complete your 5-5-5-5 breathing cycles and the radiant white light body scan from feet to head.',
      'Close your eyes and count from 100 down to 1 by threes.',
      'Set your 10-minute timer in the app and log your clean reps.',
    ],
    resetRule: 'The moment a stray thought enters, or if you pause too long or miscalculate a number, tap Reset in the Mind Gym app and start over at 100.',
    unlockBenchmark: 'Log 10 complete, flaw-free rounds in a row inside the app to unlock Exercise 4: Single Word Mental Repetition.',
    tips: [],
    completion: '10 complete, flaw-free rounds in a row.',
    unlocks: 'Exercise 4: Single-Word Focus.',
    videos: episodeVideos('Episode 9', 'Exercise 3: Counting Backwards by Threes'),
  }),
  exercise({
    id: 'ex-04', number: 4, episode: 'Episode 10', sourceTab: 'Episode 10 Script: Exercise 4 (Single-Word Focus)',
    title: 'Single-Word Focus & Total Thought Lockdown',
    objective: 'Choose one single word and hold it in your mind continuously for your entire 10-minute session, allowing zero other thoughts, images, or internal dialogue.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('What changes in Exercise 4', 'Numbers are great training wheels, but today we take them off. Instead of moving through a sequence of numbers, you choose one single word, such as “Peace”, “Focus”, “Calm”, or “One”.'),
      sec('Why this is a major leap in difficulty', [
        'No rhythmic momentum: when counting numbers, the sequence carries you forward. With a single word there is no sequence. Your mind must anchor itself to one stationary point.',
        'Exposing subtle stray thoughts: because you are holding a single word, the moment your mind starts to drift into what you are having for dinner or a memory from yesterday, the interruption becomes instantly obvious.',
      ]),
    ],
    steps: [
      'Setup and relaxation: sit in your erect posture and execute your 5-5-5-5 rhythmic breathing and your white light progressive body scan until your physical body is weightless.',
      'Select your word: pick one positive, single-syllable or simple word before you start (for example “Calm”). Stick to that exact word for the entire workout.',
      'The focus lock: close your eyes and silently repeat or hold that word in your mind with total awareness.',
    ],
    resetRule: 'If your attention drifts away from the word, or if a secondary thought slips in alongside it, tap Reset in the Mind Gym app and restart your session.',
    unlockBenchmark: 'Complete 10 flaw-free, 10-minute sessions of total single-word focus to unlock Exercise 5: Sensory Visualization.',
    tips: [],
    completion: '10 flaw-free 10-minute sessions.',
    unlocks: 'Exercise 5: Object Examination & Mental Visualization.',
    videos: episodeVideos('Episode 10', 'Exercise 4: Single-Word Focus & Total Thought Lockdown'),
  }),
  exercise({
    id: 'ex-05', number: 5, episode: 'Episode 11', sourceTab: 'Episode 11 Script: Exercise 5 (Object Examination)',
    title: 'Object Examination & Mental Visualization',
    objective: 'Train your mind to recreate physical reality, down to the exact texture, shape and color, as a crystal-clear 3D mental replica on your inner screen.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('What changes in Exercise 5', 'Up to now the exercises have been abstract, working with numbers and words. In Exercise 5 you bridge the gap between the physical world and your inner screen.'),
      sec('The physical examination (before you close your eyes)', 'Spend 2 to 3 minutes physically examining a simple, small object in front of you, such as an apple, a key, a candle, a brass key or a small stone. You are conducting a complete sensory inventory:', [
        'Visual details: examine every curve, shadow, color gradient, and minor flaw on its surface.',
        'Tactile details: pick it up and feel its weight, temperature, and surface texture in your hands.',
        'Spatial awareness: notice how light reflects off its edges from different angles.',
      ]),
    ],
    preparation: ['Examine your chosen object for 2 minutes: hold it and study it.', ...PREP_ROUTINE.map((p, i) => (i === 0 ? 'Set the object down. ' + p : p))],
    steps: [
      'Physical examination: spend 2 minutes holding and studying your chosen object.',
      'Posture and relaxation: set the object down, assume your erect posture (spine straight, hands face-down on thighs), and sweep the radiant white light from feet to head.',
      'Mental reconstruction: close your eyes and hold the vivid visual image of the object in your mind for your entire 10-minute session.',
    ],
    resetRule: 'If the image fades, distorts, or if a stray thought enters your mind, tap Reset in the Mind Gym app, open your eyes briefly to re-examine the object, and restart.',
    unlockBenchmark: 'Complete 10 flaw-free sessions holding a vivid, unbroken mental image to unlock Exercise 6: Multi-Sensory Visualization.',
    tips: [],
    completion: '10 flaw-free sessions holding a vivid, unbroken mental image.',
    unlocks: 'Exercise 6: Multi-Sensory Visualization.',
    videos: episodeVideos('Episode 11', 'Exercise 5: Object Examination & Mental Visualization'),
  }),
  exercise({
    id: 'ex-06', number: 6, episode: 'Episode 12', sourceTab: 'Episode 12 Script: Exercise 6 (Multi-Sensory Visualization)',
    title: 'Multi-Sensory Visualization & Tactile Depth',
    objective: 'Engage all of your inner senses: feel weight, sense texture, smell aromas, and experience temperature on your mental screen.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('What changes in Exercise 6', 'In Exercise 5 you held a static 3D image. Most people think visualization is just seeing pictures in your head, but true mental command means engaging all of your inner senses.'),
      sec('The 5-sense inventory (before you close your eyes)', 'Start by examining a textured physical object in front of you, for example an orange, an ice cube or a wooden cube:', [
        'Touch and texture: feel the waxy, pitted skin of the orange. Press your thumb into it to feel its firmness and weight.',
        'Temperature: notice how cool or warm it feels against your skin.',
        'Scent and taste: smell the citrus aroma of the peel.',
        'Sound: listen to the subtle sound of your fingers moving over the surface.',
      ]),
      sec('The goal', 'When you close your eyes and enter your relaxed Alpha state, your goal is not just to see the orange. It is to feel its weight in your hand, smell its scent, and experience its texture as if it were physically present.'),
    ],
    preparation: ['Spend 2 to 3 minutes holding, smelling, feeling and inspecting your physical object.', ...PREP_ROUTINE.map((p, i) => (i === 0 ? 'Place the object down. ' + p : p))],
    steps: [
      'Sensory inventory: spend 2 to 3 minutes holding, smelling, feeling, and inspecting your physical object.',
      'Posture and relaxation: place the object down, assume your upright posture, and run your 5-5-5-5 breathing and progressive white light body scan.',
      'Multi-sensory projection: close your eyes and reconstruct the object on your inner screen, holding its visual appearance, texture, weight, and scent simultaneously for your entire 10-minute session.',
    ],
    resetRule: 'If the sensory details fade, if the object dissolves into a flat picture, or if a stray thought enters, tap Reset in the Mind Gym app and restart.',
    unlockBenchmark: 'Complete 10 flaw-free multi-sensory sessions to unlock Exercise 7: Dynamic Motion & Transformation Visualization.',
    tips: [],
    completion: '10 flaw-free multi-sensory sessions.',
    unlocks: 'Exercise 7: Dynamic Motion & Object Transformation.',
    videos: episodeVideos('Episode 12', 'Exercise 6: Multi-Sensory Visualization & Tactile Depth'),
  }),
  exercise({
    id: 'ex-07', number: 7, episode: 'Episode 13', sourceTab: 'Episode 13 Script: Exercise 7 (Dynamic Motion)',
    title: 'Dynamic Motion & Mental Object Manipulation',
    objective: 'Rotate, move and transform an object on your mental screen without losing clarity or focus.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('What changes in Exercise 7', 'Until now you have held stationary images in your mind. Real mental mastery requires dynamic control: instead of holding your chosen object completely still, you use your mental focus to manipulate it in 3D space.'),
      sec('Dynamic mental manipulation', [
        '360-degree rotation: imagine holding your object (like a wooden block or apple) in mental space and slowly rotating it 360 degrees, observing how shadows, angles, and textures shift as it turns.',
        'Smooth motion control: the rotation must be smooth, controlled, and fluid, not jerky, fading, or skipping.',
        'Maintaining sensory detail: while the object is in motion, maintain its physical weight, surface texture, and color clarity continuously.',
      ]),
      sec('Why it matters, in the course’s words', 'In energy training and deep meditation, motion control strengthens your mind’s ability to project active intention into physical space.'),
    ],
    preparation: ['Examine your object for 1 to 2 minutes from all angles, turning it over in your hands.', ...PREP_ROUTINE.map((p, i) => (i === 0 ? 'Set the object down. ' + p : p))],
    steps: [
      'Physical examination: spend 1 to 2 minutes examining your object from all angles, turning it over in your hands.',
      'Posture and relaxation: set the object down, assume your upright posture, and sweep the radiant white light body scan from feet to head.',
      'Dynamic projection: close your eyes, project the object into your mind, and begin smoothly rotating or moving it in 3D space for your entire 10-minute session.',
    ],
    resetRule: 'If the rotation stutters, if the object dissolves, or if a stray thought enters your mind, tap Reset in the Mind Gym app and restart.',
    unlockBenchmark: 'Log 10 flaw-free dynamic motion sessions to unlock Exercise 8: Complex Scene & Environmental Visualization.',
    tips: [],
    completion: '10 flaw-free dynamic motion sessions.',
    unlocks: 'Exercise 8: Complex Scene & Environmental Visualization.',
    framingNote: 'The course says motion control strengthens the mind’s ability to “project active intention into physical space”. That is the programme’s teaching framing, not an established claim.',
    videos: episodeVideos('Episode 13', 'Exercise 7: Dynamic Motion & Mental Object Manipulation'),
  }),
  exercise({
    id: 'ex-08', number: 8, episode: 'Episode 14', sourceTab: 'Episode 14 Script: Exercise 8 (Environmental Visualization)',
    title: 'Environmental Visualization & Complex Scene Creation',
    objective: 'Build, enter, and sustain an entire multi-sensory environment inside your mind without letting a single detail slip.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('Full environment creation', 'Choose a specific, rich environment before you close your eyes, for example a quiet forest trail, a secluded beach, or a peaceful mountain sanctuary. Render the complete landscape with all 5 senses active simultaneously:', [
        'Visual architecture: see the canopy of trees, sunlight filtering through leaves, path details, and color depth.',
        'Auditory depth: hear the wind rustling leaves, distant water, or crunching footsteps beneath you.',
        'Tactile and thermal sensing: feel the cool breeze on your skin, the warmth of sun rays, and the ground underfoot.',
        'Olfactory scent: smell pine needles, damp earth, or crisp mountain air.',
      ]),
      sec('The goal', 'You are not just watching a movie screen. You are stepping directly into the scene as an active observer, holding the environment completely stable for 10 straight minutes.'),
    ],
    steps: [
      'Select your environment: pick one vivid environment before you begin. Keep it consistent throughout your session.',
      'Posture and relaxation: sit in your erect posture, execute your 5-5-5-5 breathing, and sweep the radiant white light body scan from feet to head.',
      'Scene projection: close your eyes, enter your environment, and hold every sensory layer intact continuously for your 10-minute workout.',
    ],
    resetRule: 'If the environment dissolves, fades to black, or if a stray real-world thought intrudes, tap Reset in the Mind Gym app and start over.',
    unlockBenchmark: 'Log 10 complete, flaw-free environmental sessions to unlock Exercise 9: Auditory Concentration & Mental Sound Recreation.',
    tips: [],
    completion: '10 complete, flaw-free environmental sessions.',
    unlocks: 'Exercise 9: Auditory Concentration.',
    videos: episodeVideos('Episode 14', 'Exercise 8: Environmental Visualization & Complex Scene Creation'),
  }),
  exercise({
    id: 'ex-09', number: 9, episode: 'Episode 15', sourceTab: 'Episode 15 Script: Exercise 9 (Auditory Concentration)',
    title: 'Auditory Concentration & Ticking Clock Visualization',
    objective: 'Isolate pure auditory focus: recreate a precise ticking sound inside your mind, with no visual aids.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('The ticking clock', 'Before closing your eyes, use a physical sound anchor, traditionally a ticking mechanical clock or watch:', [
        'Physical sound listening: hold the clock near your ear or listen to its steady rhythm for 1 to 2 minutes. Notice the exact pitch, rhythm, and subtle cadence of every tick-tock.',
        'Isolating the audio stream: when you close your eyes and enter your relaxed state, your goal is to recreate that precise ticking sound inside your mind.',
        'No visual assists: you must recreate only the sound. If your brain tries to project a visual picture of a clock face or pendulum, sweep the visual away and isolate purely the auditory sensation.',
      ]),
      sec('Why it matters, in the course’s words', 'It breaks your mind’s dependence on visual distraction and conditions your auditory awareness to hold absolute focus on a single frequency.'),
    ],
    preparation: ['Listen closely to a ticking clock or rhythm for 1 to 2 minutes.', ...PREP_ROUTINE.map((p, i) => (i === 0 ? 'Set the clock down. ' + p : p))],
    steps: [
      'Physical sound anchor: listen closely to a ticking clock or rhythm for 1 to 2 minutes.',
      'Posture and relaxation: set the clock down, assume your erect posture, execute your 5-5-5-5 breathing, and sweep the white light body scan from feet to head.',
      'Auditory projection: close your eyes and generate the steady ticking sound mentally, holding its rhythm continuously for your 10-minute session.',
    ],
    resetRule: 'If the ticking sound stops, stutters, turns into a visual picture, or if a stray thought intrudes, tap Reset in the Mind Gym app and restart.',
    unlockBenchmark: 'Log 10 complete, flaw-free auditory sessions to unlock the final concentration milestone, Exercise 10: Total Vacancy of Mind.',
    tips: [],
    completion: '10 complete, flaw-free auditory sessions.',
    unlocks: 'Exercise 10: Total Vacancy of Mind.',
    videos: episodeVideos('Episode 15', 'Exercise 9: Auditory Concentration & Ticking Clock Visualization'),
  }),
  exercise({
    id: 'ex-10', number: 10, episode: 'Episode 16', sourceTab: 'Episode 16 Script: Exercise 10 (Total Vacancy of Mind)',
    title: 'Total Vacancy of Mind',
    objective: 'Strip away all anchors and hold absolute, unbroken silence for 10 full minutes. This graduates you from the Core Concentration curriculum.',
    roundKind: 'session', roundSeconds: 600, roundUnit: 'session',
    sections: [
      sec('What it means', 'In traditional mental conditioning this state is known as Chitta Vritti Nirodha, the total cessation of thought fluctuations.', [
        'No words, no numbers: you do not repeat a mantra, count a sequence, or speak internally.',
        'No visuals or sounds: you do not project pictures, colors, shapes, or mental audio.',
        'Pure conscious awareness: you maintain crisp, razor-sharp awareness, but you hold your mental screen in complete blackness and absolute silence.',
      ]),
      sec('Why it is the hardest exercise', 'An untrained mind abhors a vacuum. The moment you clear away all thoughts, your subconscious will try to fill the void with memories, random songs, body sensations, or doubts. Holding pure emptiness requires absolute mastery over your focus.'),
    ],
    steps: [
      'Posture and deep relaxation: assume your erect posture, execute your 5-5-5-5 rhythmic breathing, and sweep the radiant white light body scan from feet to head until your body is 100% relaxed.',
      'Clear the screen: close your eyes, drop all thoughts, and drop all visual and auditory anchors. Stand as a silent, conscious observer in pure mental space.',
    ],
    resetRule: 'The instant a single stray thought, word, image, or emotion enters your awareness, tap Reset in the Mind Gym app and restart your timer.',
    unlockBenchmark: 'Complete 10 flaw-free, 10-minute sessions of total vacancy to officially graduate from the Core Concentration Curriculum and unlock the Applied Energy & Meditation Module.',
    tips: [],
    completion: '10 flaw-free 10-minute sessions of total vacancy. This graduates you from Phase 1.',
    unlocks: 'Phase 2: Applied Energy & Subtle Kinetic Training (Module 11).',
    videos: episodeVideos('Episode 16', 'Exercise 10: Total Vacancy of Mind'),
  }),
);

// ═════════════════════════════════════════════════════════════════════════════
// PHASE 2: APPLIED ENERGY & SUBTLE KINETIC TRAINING (Modules 11 to 16)
//
// The source gives a title and a one-line description for each module and nothing
// more: no scripts exist yet. These are shown as "in development" and cannot be
// started. When a script is written, replace the placeholder with its sections,
// steps and rules, give it roundKind / roundsRequired, and delete `comingSoon`.
// ═════════════════════════════════════════════════════════════════════════════
const module2 = (m) => ({
  kind: 'exercise', phase: 'phase2', provenance: 'source', sourceTab: 'The Complete Course Roadmap',
  comingSoon: true, requirement: 'streak', resetBehavior: 'strict', roundKind: 'session', roundSeconds: 600, roundsRequired: 10, roundUnit: 'session',
  steps: [], tips: [], preparation: [], framingNote: PHASE2_NOTE,
  completion: 'To be defined when the module script is written.', ...m,
  videos: [
    { id: 'explain', title: `Module ${m.number}: ${m.title}`, url: null, durationHint: null },
    { id: 'practice', title: `Module ${m.number}: guided practice`, url: null, durationHint: null },
  ],
});

items.push(
  module2({ id: 'mod-11', number: 11, episode: 'Episode 17', title: 'Bio-Energy Sensing & Hand Sensitivity Workouts',
    objective: 'Training tactile sensitivity to feel the resistance, heat, and magnetic push/pull of the etheric field between your palms.',
    sections: [sec('What this module covers', 'Training tactile sensitivity to feel the resistance, heat, and magnetic push/pull of the etheric field between your palms.')] }),
  module2({ id: 'mod-12', number: 12, title: 'Aura & Energy Field Awareness',
    objective: 'Visualizing and projecting energy fields around physical objects and your own body.',
    sections: [sec('What this module covers', 'Visualizing and projecting energy fields around physical objects and your own body.')] }),
  module2({ id: 'mod-13', number: 13, title: 'Psi-Wheel Construction & Setup',
    objective: 'Building proper, low-friction micro-PK testing tools (paper or foil rotors on needles) and glass or plastic draft enclosures to rule out heat and air currents.',
    sections: [sec('What this module covers', 'Building proper, low-friction micro-PK testing tools (paper or foil rotors on needles) and glass or plastic draft enclosures to rule out heat and air currents.')] }),
  module2({ id: 'mod-14', number: 14, title: 'Micro-Telekinesis (Psi-Wheel Rotation)',
    objective: 'Combining Phase 1’s single-pointed focus with energy projection to induce consistent, deliberate rotation of the psi-wheel on demand (clockwise and counterclockwise).',
    sections: [sec('What this module covers', 'Combining Phase 1’s single-pointed focus with energy projection to induce consistent, deliberate rotation of the psi-wheel on demand (clockwise and counterclockwise).')] }),
  module2({ id: 'mod-15', number: 15, title: 'Distance & Draft-Proof Enclosures',
    objective: 'Increasing the distance between the practitioner and the target, operating strictly under sealed glass containers to eliminate physical interference.',
    sections: [sec('What this module covers', 'Increasing the distance between the practitioner and the target, operating strictly under sealed glass containers to eliminate physical interference.')] }),
  module2({ id: 'mod-16', number: 16, title: 'Heavier Object Focus & Direct Kinetic Projection',
    objective: 'Transitioning from lightweight rotors to floating objects in water, pendulum swaying, and heavier physical targets.',
    sections: [sec('What this module covers', 'Transitioning from lightweight rotors to floating objects in water, pendulum swaying, and heavier physical targets.')] }),
);

module.exports = { course, phases, items };
