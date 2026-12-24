---
version: 1
slug: "index-qmd"
primary_target: "index.qmd"
related_targets: ["styles/problems.css","theme/light.scss","theme/dark.scss","styles/tab-head.css","_templates/tab-head.ejs","_templates/problem-set.ejs","_templates/activity-field.ejs","scripts/sync_deepml.py"]
---

# Home (index.qmd): Problems

Scope: the site's front door, now the problem list. Mode: Operate (find a solved problem, open it on Deep-ML, see what was done each day). Audiences equal: hiring visitors and learners; the owner checks daily progress here.

Constraints: only solved problems are listed; no totals out of Deep-ML's catalogue, no planned slots, no legends, no numbered captions (owner, 2026-11-22). No invented stats. Filters are radio inputs with CSS `:has()` and work without a script; `assets/problem-list.js` adds sorting, greys out choices that lead nowhere, and opens a day of the calendar in the table (owner, 2026-12-24, after a review). Problem statements belong to Deep-ML and are linked, never copied.

Data: `scripts/sync_deepml.py` (pre-render) reads github.com/MinhBoba/deep-ml, which Deep-ML pushes to on every solve, and writes one list, `problems.yml` (generated, gitignored); every title opens the problem on Deep-ML. CI rebuilds on a schedule so the site follows without a push.

Owner decisions 2026-12-23: Data and System tabs removed; whole site pixelated, similar to deep-ml.com; Home is about problems; Overview and Concepts removed; the site is renamed from mdrat to argminh. This supersedes every earlier Home decision (navy card, Start here, notes map, concept graph, From the Lab on Home). Later the same day: the tabs stay visible at every width, a pixel sea follows the cursor, and the Visit Deep-ML button is gone. Then: the sea is limited to the title section on every tab, its waves are strong enough to move the letters and buttons, and the whole site is more pixelated. Then: the site is named Mspace, with the owner's own logo alone in the navbar. Then: problems link straight to Deep-ML with no pages here, and every tab title takes the shape of a banner the owner supplied (logo tile with an offset square, pill, name, two lines of text, a line, facts, a round button), each with its own logo and with the source button kept.

## Direction contract

THESIS: Home is a working problem set whose record of days is drawn in pixels. It refuses the portfolio hero and the stat-tile row.

OWN-WORLD: Near-black ground, chalk ink, lit-pixel pink as the one interaction colour, green/amber/red only for difficulty. Jersey 10 for everything scanned or clicked, Hanken Grotesk for lecture prose, JetBrains Mono for code. Panels, chips and buttons share one corner, stepped in two pixels. The mark is the owner's pixel M with a ring and a star, in its own blues, shown without the name. Light theme is the same system on cool paper.

STORY: The visitor sees what was solved and when, narrows by difficulty or topic, opens a problem on Deep-ML, or the code on GitHub.

FIRST VIEWPORT: the tab title, on a sheet of water that carries it: a check mark on a lavender or navy tile, a pill, "Problems", one sentence, then the number solved, the latest solve and a round button to the code on GitHub; beneath, the activity field with Topics beside it: one cell per day, as many weeks as fit, ending today, a grey block when idle, a pink sun that grows with the number solved, and slow clouds drifting over the empty days; then the filters under it and the first rows of the table across the full width.

FORM: seed: none (pinned). "re-design the whole thing in pixelated style, similar to deep-ml.com"; "the home page need to be about problem, similar to deep-ml, remove the overview, concept".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
