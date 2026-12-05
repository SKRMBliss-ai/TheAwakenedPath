/** Practice material for the daily session. Each list is stepped through one a session, so days differ. */

export const SORT_SETS = [
  [{"text":"My friend hasn’t replied for two days.","kind":"fact","why":"That’s what the screen shows. The reason isn’t known yet."},{"text":"She must be upset with me.","kind":"story","why":"A guess about her mind. There are many other reasons."},{"text":"The deadline moved to Thursday.","kind":"fact","why":"A date in a calendar."},{"text":"If I get this wrong, everything falls apart.","kind":"story","why":"A prediction dressed up as a certainty."}],
  [{"text":"My manager asked for a meeting at 4.","kind":"fact","why":"The invite says exactly that."},{"text":"I’m about to be told off.","kind":"story","why":"Nothing yet says what the meeting is about."},{"text":"I slept five hours last night.","kind":"fact","why":"The clock would agree."},{"text":"Today is going to be a disaster.","kind":"story","why":"The day hasn’t happened yet."}],
  [{"text":"I said “um” a few times while speaking.","kind":"fact","why":"A recording would show it."},{"text":"They all think I’m not good enough.","kind":"story","why":"Nobody can see inside every mind."},{"text":"Two people looked at their phones.","kind":"fact","why":"A camera would see that."},{"text":"I’m boring people.","kind":"story","why":"A conclusion the mind added."}],
  [{"text":"I didn’t exercise this week.","kind":"fact","why":"That is what happened."},{"text":"I have no discipline at all.","kind":"story","why":"One week stretched into a whole person."},{"text":"My cousin bought a new house.","kind":"fact","why":"An event, nothing more."},{"text":"I’m falling behind in life.","kind":"story","why":"A comparison turned into a verdict."}],
  [{"text":"My child raised their voice at me.","kind":"fact","why":"A camera would record it."},{"text":"They don’t respect me.","kind":"story","why":"One moment read as the whole relationship."},{"text":"The dishes are still in the sink.","kind":"fact","why":"Visible and checkable."},{"text":"Nobody here ever helps.","kind":"story","why":"“Nobody” and “ever” are the story."}],
  [{"text":"My message was read at 9:10.","kind":"fact","why":"The app shows the time."},{"text":"They’re ignoring me on purpose.","kind":"story","why":"The purpose can’t be seen."},{"text":"I made an error in the report.","kind":"fact","why":"It can be pointed to."},{"text":"I always ruin things.","kind":"story","why":"“Always” stretches one error over a life."}],
  [{"text":"I felt my heart beat faster.","kind":"fact","why":"A body signal you can notice."},{"text":"Something terrible is coming.","kind":"story","why":"The mind explaining a sensation."},{"text":"The bill is due on Friday.","kind":"fact","why":"It’s written on the bill."},{"text":"I’ll never manage money well.","kind":"story","why":"A forecast about forever."}],
];

export const STREAM_SETS = [
  ["I’m behind on everything","What if they say no?","I should have said something","Why did I say that?"],
  ["Not good enough yet","Too much to do","They didn’t invite me","What if I fail?"],
  ["I’m so tired of this","It’s my fault","What will they think?","I can’t keep up"],
  ["I forgot something important","Everyone else is ahead","This will never change","I let them down"],
  ["What if I get ill?","I should be calmer","They’re annoyed with me","There’s no time"],
  ["I made the wrong choice","I have to be perfect","Nobody really listens","Tomorrow will be hard"],
  ["I can’t switch off","I said too much","I’m not doing enough","Something will go wrong"],
];

export const REFRAMES = [
  {"parts":[{"t":"I","fixed":true},{"t":"always","opts":["sometimes","today"],"why":"<b>All-or-nothing words</b> make one moment feel like your whole life."},{"t":"mess things up","opts":["make mistakes","get some things wrong"],"why":"<b>Labels</b> hit harder than descriptions. Describe what happened instead."},{"t":"at work.","fixed":true}],"endings":["and I’m learning from them.","like everyone does.","and I can fix this one."]},
  {"parts":[{"t":"I","fixed":true},{"t":"should","opts":["would like to","could"],"why":"<b>“Should” rules</b> turn a wish into a failure."},{"t":"never","opts":["try not to"],"why":"<b>All-or-nothing words</b> make one moment feel like your whole life."},{"t":"feel anxious.","fixed":true}],"endings":["and it passes when I let it.","and feeling it is allowed.","and I can be gentle with it."]},
  {"parts":[{"t":"They","fixed":true},{"t":"definitely","opts":["might","may not"],"why":"<b>Mind reading</b> treats a guess as if you had been told."},{"t":"think I’m useless","opts":["have other things on their mind","not have noticed"],"why":"<b>Mind reading</b> treats a guess as if you had been told."},{"t":"today.","fixed":true}],"endings":["and I can simply ask.","and I don’t have to guess.","and my worth doesn’t depend on it."]},
  {"parts":[{"t":"This","fixed":true},{"t":"will","opts":["might","may not"],"why":"<b>Predictions</b> sound certain, but they haven’t happened."},{"t":"be a disaster","opts":["be difficult","go differently than I fear"],"why":"<b>Predictions</b> sound certain, but they haven’t happened."},{"t":"tomorrow.","fixed":true}],"endings":["and I’ll handle one step at a time.","and I’ve got through hard days before.","and I can prepare a little."]},
  {"parts":[{"t":"I am","fixed":true},{"t":"the only one","opts":["one of many people"],"why":"<b>All-or-nothing words</b> make one moment feel like your whole life."},{"t":"falling behind","opts":["still finding my way","moving at my own pace"],"why":"<b>Comparing</b> sets your inside against someone else’s outside."},{"t":"in life.","fixed":true}],"endings":["and that is allowed.","and my path is mine.","and today I can take one step."]},
  {"parts":[{"t":"I","fixed":true},{"t":"never","opts":["don’t always","haven’t yet"],"why":"<b>All-or-nothing words</b> make one moment feel like your whole life."},{"t":"get it right","opts":["manage it the first time","find it easy"],"why":"<b>Labels</b> hit harder than descriptions. Describe what happened instead."},{"t":"with my family.","fixed":true}],"endings":["and I keep trying.","and repair is possible.","and one kind moment counts."]},
  {"parts":[{"t":"I","fixed":true},{"t":"must","opts":["would love to","can try to"],"why":"<b>“Should” rules</b> turn a wish into a failure."},{"t":"keep everyone happy","opts":["care about people","help where I can"],"why":"<b>“Should” rules</b> turn a wish into a failure."},{"t":"all the time.","fixed":true}],"endings":["and my needs count too.","and saying no can be kind.","and nobody can please everyone."]},
];

export const MISSION_LIST = [
  "Next time your mind tells a story about someone, quietly say to yourself: “that’s a story.”",
  "Before you reply to one message today, take one slow breath first.",
  "Catch one “always” or “never” in your head today and swap it for “sometimes.”",
  "At one meal today, put the phone away for the first five bites and just taste.",
  "Tell one person one thing you appreciate about them today.",
  "When your shoulders tighten today, let them drop and breathe out slowly.",
  "Write down one thing that went right before you sleep.",
  "Take a two-minute walk and name five things you see.",
  "When you hear “should” in your head, try “could” and notice the difference.",
  "Do one small task you have been putting off, for just five minutes.",
  "Ask one question today instead of guessing what someone meant.",
  "Pause once at midday and ask: what do I need right now?",
  "Let one small annoyance pass today without commenting. Notice how it feels.",
  "Speak to yourself once today the way you would to a good friend.",
];

/** The item for this session; wraps round at the end of the list. */
export const turn = <T,>(list: T[], n: number, offset = 0): T => list[(n + offset) % list.length];
