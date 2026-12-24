# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally (confirmed 2026-11-15):

- **Hiring managers and recruiters** evaluating an ML engineer / data scientist. They scan quickly for proof of skill: problems solved by hand, reproduced papers, shipped projects, depth of study.
- **Peers and learners** (engineers, students) who come for the solved problems, lecture notes, formulas and algorithm animations, and return to them.

The owner also uses the site as a personal, public study hub and checks their daily practice there.

## Product Purpose

A static portfolio and learning hub. Home is the record of machine learning problems solved on Deep-ML, each linked to the problem there. Beside it sit hands-on work (paper reproductions and GitHub projects in Lab) and study notes by domain (Machine Learning, Math), with lecture videos, notes, formulas, code and animations on the same page. Success: a hiring visitor sees steady, real practice within a minute, and a learner finds and returns to useful notes.

## Positioning

Learning in the open, one problem at a time: Home shows what was solved and on which day, with the code one click away on GitHub. Each lecture page puts the video, the owner's notes, the maths and the code together, and Lab pages report reproduced results against the paper's reported ones. The work is the proof.

## Operating Context

- Content is authored as Quarto `.qmd` files in the Git repo; one file per page, folder decides the tab.
- Listings build index pages and cards from page headers; new content appears automatically.
- Hosted on GitHub Pages, rendered by GitHub Actions on every push and four times a day.
- Solved problems come from https://github.com/MinhBoba/deep-ml, which Deep-ML pushes to on every solve. `scripts/sync_deepml.py` turns them into a list during the build. Each title opens the problem on Deep-ML; the site has no pages of its own for them (owner, 2026-12-23).
- The Machine Learning and Math tabs hold two sections, Lectures and Problems; Problems is the Home table filtered to that tab (owner, 2026-12-23). Course pages are reached from the menus.
- Deep-ML pushes no notes, and only the title, topic and link of a Math solve. Its free notes stay in the browser they were typed in, so notes live on lecture pages only.

## Capabilities and Constraints

- Four tabs: Problems (Home), Lab, Machine Learning, Math. Data and System were removed on 2026-12-23.
- Static only: no backend, no runnable code in the browser. Home filters are plain form controls and CSS; a small script adds sorting and opens a day of the calendar in the list. Formulas via KaTeX; code is static, highlighted.
- Problem statements belong to Deep-ML: link to them, never copy them.
- YouTube embeds only where the owner allows embedding (many university channels, e.g. Stanford CS229, do not).
- No scroll effects or decorative motion; animation is limited to animated figures and algorithm step players inside notes. Four exceptions: a change of page dissolves in pixel blocks (owner, 2026-12-24); on Home, slow weather drifts over the activity field, where solved days are small suns (owner, 2026-12-24); at the end of every page, an easter egg: a hard pull past the bottom shuts the page and the owner's details fly in, and only a bar that fills with the pull hints at it (owner, 2026-12-24); and the pixel sea behind each page's title section, whose waves carry the title and buttons and which moves only with the pointer (owner, 2026-12-23).
- Power BI embeds show public or synthetic data only.
- English only for now; Vietnamese may be added later (undecided).
- Open decisions (from the build plan): custom domain, Manim vs matplotlib only, Power BI account, own vs curated lecture videos.

## Brand Commitments

- Site name: Mspace, capital M only (owner, 2026-12-23; earlier names were mdrat and argminh). The mark is the owner's own: a pixel M with a ring and a star, shown without the name beside it. Each tab has its own pixel logo in the same navy and lavender: a check mark, a flask, a neuron and an integral sign (owner, 2026-12-23). The owner presents as an ML engineer / data scientist.
- Owner presents as "Minh"; the site's line is "Digital notebook for learning and researches". GitHub: https://github.com/MinhBoba; site at https://minhboba.github.io.
- Visual style: pixelated, similar to deep-ml.com, without copying its logo or artwork (owner, 2026-12-23). The owner then asked for more of it: pixel type everywhere except lecture prose, formulas and code.
- Public email, LinkedIn, photo and CV are not yet provided; do not invent them, and do not publish the owner's private email without confirmation.

## Evidence on Hand

- Solved Deep-ML problems, with the code in the owner's GitHub repository, growing as the owner practises (first solve 20 December 2026).
- Lecture pages: `ml/cs229/lecture02-linear-regression.qmd` and `math/calculus/lecture16-six-functions-six-rules-six.qmd`.
- No Lab papers or projects written yet; no metrics, testimonials, employers or results exist. Do not fabricate any.

## Product Principles

1. Lead with the problems: what was solved and when. Only solved work appears, with no catalogue totals or planned slots (owner, 2026-12-23).
2. Every claim of skill links to an artifact (a reproduction, a repo, a notes page).
3. Adding content must stay as cheap as solving a problem or dropping one Markdown file into a folder; no hand-maintained card grids or counts.
4. Reading comes first: notes, formulas and code must be comfortable to study in both light and dark themes.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, keyboard navigation, alt text on every figure and animation, reduced-motion respected.
