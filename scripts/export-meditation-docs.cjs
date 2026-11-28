// Regenerates docs/meditation-course/*.md from functions/meditation-course/content.js
// so the documents never drift from what the app serves.  Run: node scripts/export-meditation-docs.cjs
const fs = require('fs');
const path = require('path');
const { course, phases, items } = require('../functions/meditation-course/content');
const out = path.join(__dirname, '..', 'docs', 'meditation-course');
const label = (i) => (i.kind === 'lesson' ? 'Lesson' : i.phase === 'phase2' ? `Module ${i.number}` : `Exercise ${i.number}`);
const list = (a) => a.map((x) => `- ${x}`).join('\n');
const num = (a) => a.map((x, n) => `${n + 1}. ${x}`).join('\n');

// ── CURRICULUM.md ───────────────────────────────────────────────────────────
let c = `# The Meditation Course: full curriculum\n\n_Generated from \`functions/meditation-course/content.js\`. Edit that file, not this one._\n\n`;
c += `**Provenance key:** \`source\` = from the roadmap document. \`designed\` = designed by the Mind Gym course team's instructional design from the roadmap's topics (the roadmap names the topics but not the exercise-level detail). **Please review every \`designed\` item.**\n\n`;
for (const ph of phases) {
  c += `## ${ph.kicker}: ${ph.title}\n\n${ph.blurb}\n\n`;
  for (const i of items.filter((x) => x.phase === ph.id)) {
    c += `### ${label(i)}: ${i.title}\n\n_Provenance: ${i.provenance}${i.roadmapTopic ? ` · Roadmap topic: ${i.roadmapTopic}` : ''}_\n\n**Objective.** ${i.objective}\n\n`;
    if (i.body) c += `${i.body.map((b) => `> ${b}`).join('\n>\n')}\n\n**Completion.** ${i.completion}\n\n`;
    if (i.kind === 'exercise') {
      c += `**Skill trained.** ${i.skill}\n\n**Why it follows the previous one.** ${i.whyFollows}\n\n**Steps**\n\n${num(i.steps)}\n\n`;
      c += `**Round length.** ${i.duration} (${i.roundSeconds}s, enforced by the server)\n\n**Requirement type.** ${i.requirement === 'streak' ? `${i.roundsRequired} flawless rounds in a row` : `${i.roundsRequired} completed sessions`} · reset behaviour: ${i.resetBehavior}\n\n`;
      c += `**Reset rule.** ${i.resetRule}\n\n**A flawless round.** ${i.flawless}\n\n**Progression.** ${i.progression}\n\n**Common difficulties**\n\n${list(i.difficulties)}\n\n**When concentration is lost**\n\n${list(i.whenLost)}\n\n**Completion.** ${i.completion}\n\n**In-app practice.** ${i.practiceExperience}\n\n**Tracking.** ${i.tracking}\n\n**Unlocks.** ${i.unlocks}\n\n`;
      if (i.evidence) c += `**Experience / observation / evidence**\n\n- Experienced: ${i.evidence.experienced}\n- Observed: ${i.evidence.observed}\n- Hypothesis: ${i.evidence.hypothesis}\n- Established: ${i.evidence.established}\n\n`;
      if (i.designerNote) c += `> ⚠️ ${i.designerNote}\n\n`;
    }
  }
}
fs.writeFileSync(path.join(out, 'CURRICULUM.md'), c);

// ── VIDEO_OUTLINES.md ───────────────────────────────────────────────────────
let v = `# YouTube video slots and teaching outlines\n\n_Generated from \`functions/meditation-course/content.js\`._\n\n## How to add a video\n\n1. Upload the video to YouTube.\n2. Open \`functions/meditation-course/content.js\` and find the item below.\n3. In its \`videos\` array, set \`url\` to the YouTube link (or the 11-character id).\n4. Deploy: \`firebase deploy --only functions:meditationCourse\`.\n\nEvery exercise has two slots: **explain** and **practice**. Lessons have one slot. An empty slot shows "Video coming soon".\n\n## Slot checklist (${items.reduce((n, i) => n + i.videos.length, 0)} slots)\n\n| # | Item | Slot | Suggested title | Status |\n|---|---|---|---|---|\n`;
let n = 0;
for (const i of items) for (const s of i.videos) v += `| ${++n} | ${label(i)} | \`${i.id}\` / \`${s.id}\` | ${s.title} | ${s.url ? 'added' : 'to record'} |\n`;
v += `\n## Teaching outlines\n\nThese are suggested outlines for the videos you record. They are not shown to students.\n\n`;
for (const i of items.filter((x) => x.kind === 'exercise')) {
  v += `### ${label(i)}: ${i.title}\n\n`;
  for (const s of i.videos) v += `**${s.title}**\n\n${list(s.outline)}\n\n`;
}
fs.writeFileSync(path.join(out, 'VIDEO_OUTLINES.md'), v);
console.log('wrote CURRICULUM.md and VIDEO_OUTLINES.md');
