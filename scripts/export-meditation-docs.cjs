// Regenerates docs/meditation-course/CURRICULUM.md and VIDEO_SLOTS.md from
// functions/meditation-course/content.js so the documents never drift from what the
// app serves.  Run: node scripts/export-meditation-docs.cjs
const fs = require('fs');
const path = require('path');
const { course, phases, items } = require('../functions/meditation-course/content');
const out = path.join(__dirname, '..', 'docs', 'meditation-course');
const label = (i) => (i.kind !== 'exercise' ? i.label || (i.kind === 'practice' ? 'Practice' : 'Lesson') : i.phase === 'phase2' ? `Module ${i.number}` : `Exercise ${i.number}`);
const list = (a) => a.map((x) => `- ${x}`).join('\n');
const num = (a) => a.map((x, n) => `${n + 1}. ${x}`).join('\n');

// ── CURRICULUM.md ───────────────────────────────────────────────────────────
let c = `# The Meditation Course: full curriculum\n\n_Generated from \`functions/meditation-course/content.js\`. Edit that file, not this one. Every item comes from the Google Doc "The Complete Course Roadmap"; its source tab is named under each heading._\n\n`;
for (const ph of phases) {
  c += `## ${ph.kicker}: ${ph.title}\n\n${ph.blurb}\n\n`;
  for (const i of items.filter((x) => x.phase === ph.id)) {
    c += `### ${label(i)}: ${i.title}\n\n_Source tab: ${i.sourceTab}${i.episode ? ` · ${i.episode}` : ''}${i.comingSoon ? ' · **script not written yet (in development)**' : ''}_\n\n**Objective.** ${i.objective}\n\n`;
    for (const s of i.sections || []) {
      c += `**${s.title}**\n\n`;
      for (const p of s.paragraphs) c += `${p}\n\n`;
      if (s.bullets.length) c += `${list(s.bullets)}\n\n`;
    }
    if (i.kind === 'exercise' && !i.comingSoon) {
      if (i.preparation && i.preparation.length) c += `**Before you start the timer**\n\n${num(i.preparation)}\n\n`;
      c += `**How to practise**\n\n${num(i.steps)}\n\n`;
      c += `**Round model.** ${i.roundKind === 'count' ? `one complete count is a round (minimum ${i.minRoundSeconds}s pace floor, set by the engineer, not in the source), within a ${i.sessionSeconds / 60}-minute app session` : `one full ${i.roundSeconds / 60}-minute session is a round`} · ${i.roundsRequired} consecutive flawless rounds to unlock the next\n\n`;
      c += `**Reset Rule.** ${i.resetRule}\n\n**Unlock benchmark.** ${i.unlockBenchmark}\n\n`;
      if (i.tips && i.tips.length) c += `**Tips**\n\n${list(i.tips)}\n\n`;
      c += `**Unlocks.** ${i.unlocks}\n\n`;
    } else if (i.completion) c += `**Completion.** ${i.completion}\n\n`;
    if (i.framingNote) c += `> Note on terms: ${i.framingNote}\n\n`;
  }
}
fs.writeFileSync(path.join(out, 'CURRICULUM.md'), c);

// ── VIDEO_SLOTS.md ──────────────────────────────────────────────────────────
const total = items.reduce((n, i) => n + i.videos.length, 0);
let v = `# YouTube video slots\n\n_Generated from \`functions/meditation-course/content.js\`._\n\nYou already have a script for almost every video, so each slot below is mapped to the tab of your Google Doc it comes from.\n\n## How to add a video\n\n1. Upload the video to YouTube.\n2. Open \`functions/meditation-course/content.js\`, find the item, and in its \`videos\` array set \`url\` to the YouTube link (or the 11-character id).\n3. Deploy: \`firebase deploy --only functions:meditationCourse\`.\n\nExercises have two slots: **explain** (the episode) and **practice** (a guided session you may want to record as audio or video). Everything else has one slot. An empty slot shows "Video coming soon".\n\n## Slot checklist (${total} slots)\n\n| # | Step | Slot | Title | Source script tab | Status |\n|---|---|---|---|---|---|\n`;
let n = 0;
for (const i of items) for (const s of i.videos) v += `| ${++n} | ${label(i)}${i.comingSoon ? ' (in development)' : ''} | \`${i.id}\` / \`${s.id}\` | ${s.title} | ${s.id === 'practice' ? '_no script yet_' : i.sourceTab} | ${s.url ? 'added' : 'to record'} |\n`;
fs.writeFileSync(path.join(out, 'VIDEO_SLOTS.md'), v);
console.log(`wrote CURRICULUM.md and VIDEO_SLOTS.md (${items.length} items, ${total} video slots)`);
