---
name: Mspace
description: A problem set and study notebook drawn in pixels, dark by default.
colors:
  ground: "#0c0d12"
  panel: "#14161d"
  wash: "#1d202a"
  ink: "#f3f4f8"
  muted: "#a6abba"
  rule: "#2d313e"
  speck: "#4c5368"
  accent: "#ff9db5"
  level-easy: "#3ddc84"
  level-medium: "#ffc145"
  level-hard: "#ff7565"
  ink-ml: "#ff9466"
  ink-math: "#8bb4ff"
  ink-lab: "#f3f4f8"
  code-ground: "#1b1e27"
  code-ink: "#ffb3c6"
  ground-light: "#f4f5f9"
  panel-light: "#ffffff"
  wash-light: "#e6e9f1"
  ink-light: "#14161d"
  muted-light: "#545a6b"
  rule-light: "#cbd0dd"
  speck-light: "#b4bbcc"
  accent-light: "#b3204c"
  level-easy-light: "#0f6b3b"
  level-medium-light: "#825300"
  level-hard-light: "#b92c1c"
  ink-ml-light: "#b04010"
  ink-math-light: "#2456c9"
  ink-lab-light: "#14161d"
  code-ground-light: "#e6e9f1"
  code-ink-light: "#97193f"
  brand-text: "#b4b8d9"
  brand-tile: "#d9d6ff"
  brand-mark: "#0b1240"
  brand-shade: "#5b57d6"
  brand-spark: "#7a95fe"
  brand-glow: "#312e7a"
  brand-glow-ink: "#e2e0ff"
  brand-text-light: "#474c8a"
  brand-tile-light: "#05144f"
  brand-mark-light: "#ffffff"
  brand-shade-light: "#b9b9fb"
  brand-glow-light: "#d8d3fe"
  brand-glow-ink-light: "#2523a0"
typography:
  display:
    fontFamily: "Jersey 10, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "74.667px"
    fontWeight: 400
    lineHeight: 1
  headline:
    fontFamily: "Jersey 10, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: 1
  section:
    fontFamily: "Jersey 10, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "37.333px"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Jersey 10, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: 1
  label:
    fontFamily: "Jersey 10, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "18.667px"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  code:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Code, Consolas, monospace"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  none: "0px"
spacing:
  pixel: "4px"
  pixel-small: "2px"
  chip-gap: "0.5rem"
  row: "0.6rem"
  shore: "28px"
  block: "2rem"
  section: "3rem"
components:
  button-round:
    backgroundColor: "{colors.brand-glow}"
    textColor: "{colors.brand-glow-ink}"
    rounded: "{rounded.none}"
    size: "48px"
  button-round-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ground}"
  button-quiet:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.35rem 0.9rem 0.4rem"
  chip:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.1rem 0.7rem 0.15rem"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  problem-table:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.none}"
  problem-row-hover:
    backgroundColor: "{colors.wash}"
  topic-list:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.none}"
  code-block:
    backgroundColor: "{colors.panel}"
    typography: "{typography.code}"
    rounded: "{rounded.none}"
  callout:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.none}"
    padding: "0.8rem 1rem 0.7rem"
---

# Design System: Mspace

## Overview

**Creative North Star: "The Lit Pixel"**

The site is a problem set whose record of days is drawn in pixels. The mark is the owner's own: an M, half of it lit, with a ring passing in front and a star above. The owner asked for a pixelated style similar to deep-ml.com (2026-12-23), which replaces the earlier "Figure Journal" look entirely.

The page is near-black with chalk ink. Everything a visitor scans or clicks is set in a pixel face, at sizes where its pixels land on the screen's; only lecture prose, formulas and code are not. Boxes are flat panels whose corners step in by two pixels, so a button, a chip, a table and a code block all belong to one family. Every page opens on a title section that stands on water: move the cursor over it and the letters and buttons ride the waves. Dark is the default; light is the same system on cool paper, one click away in the navbar.

Colour carries meaning. Pink marks what can be used and what was solved. Green, amber and red mark difficulty and nothing else. Machine Learning and Math each keep one ink inside their own tab.

**Key Characteristics:**
- Pixel type (Jersey 10) for all but long reading, a grotesk for lecture prose (Hanken Grotesk), a mono for code (JetBrains Mono).
- One shape: the pixel frame, a flat box with corners cut in two steps.
- Icons drawn pixel by pixel, never smooth.
- One interaction colour (pink), three difficulty colours, two tab inks.
- No radius, blur or decorative gradient, and no motion beyond the title sea, the change of page, the weather on Home, and the end of a page.
- Only work that exists is shown.

## Colors

Chalk on near-black, with one lit colour. Values below are dark, then light.

### Primary
- **Lit Pink** (#ff9db5; #b3204c): solved days (with `--sun-edge` and `--sun-core` for their shade and glow, and `--sun-haze` for their light on the days beside them, a grey with a little rose in it), hover, keyboard focus, the selected topic, the pixel row under the current tab, text selection.

### Secondary
- **Easy Green** (#3ddc84; #0f6b3b), **Medium Amber** (#ffc145; #825300), **Hard Red** (#ff7565; #b92c1c): the difficulty label, its filter chip and its block in the Topics panel.

### Tertiary
- **Machine Learning Orange** (#ff9466; #b04010) and **Math Blue** (#8bb4ff; #2456c9): prose links, the current page in the side menu and the tab's pixel row, inside that tab only. The Lab uses Ink.

### Neutral
- **Ground** (#0c0d12; #f4f5f9): page, navbar, footer.
- **Panel** (#14161d; #ffffff): tables, chips, quiet buttons, code, callouts, menus.
- **Wash** (#1d202a; #e6e9f1): row hover, the selected topic.
- **Ink** (#f3f4f8; #14161d): text, selected chips, today's corner marks.
- **Muted** (#a6abba; #545a6b): labels, dates, topics, captions.
- **Rule** (#2d313e; #cbd0dd): frames and dividers.
- **Cloud** (`--cloud-0` #5d606a to `--cloud-1` #989ba4; #eaecf0 to #d8dae0): the empty days of the activity field, blended from a clear sky to the thickest cloud. Lighter and less blue than the other greys (owner, 2026-12-24), but on the dark ground even the thickest cloud stays dimmer than a solved day (owner, 2026-12-24, after a review). `--cloud-lit` (#d3d5db; #d8dae0) is an empty day under the cursor.
- **Speck** (#4c5368; #b4bbcc): menu frames, link underlines. Decorative only, never text.
- **Sea** (`--sea-swell`, `--sea-crest`, `--sea-foam`): the waves behind the title section, from their foot to their tip. Greys, except the tips inside a tab, which take 65% of its ink (Lab 40%, its ink being the colour of text). Waves pass behind text, so keep the tips at least 2:1 against it. Never pink: pink stays for what can be used.

### Brand (tab titles only)
- **Tile and mark** (`--brand-tile`, `--brand-mark`: navy on lavender; white on navy), **Shade** (`--brand-shade`: #5b57d6; #b9b9fb), **Spark** (`--brand-spark`: #7a95fe), **Glow** (`--brand-glow`, `--brand-glow-ink`): the logo's navy and lavender, for the drawings, the pill and the round button in a tab's title. `--brand-ink` and `--brand-text` set its words.

### Named Rules
**The Difficulty Rule.** Green, amber and red mean easy, medium and hard. They never mean success, warning, error or decoration, and the word always appears beside the colour.

**The One Lit Colour Rule.** Pink is the only colour for "you can act on this" and "this was solved". A tab ink replaces it only for links and markers inside that tab.

## Typography

**Display Font:** Jersey 10 (with Hanken Grotesk, sans-serif)
**Body Font:** Hanken Grotesk (with system-ui, Segoe UI, sans-serif)
**Label/Mono Font:** JetBrains Mono (with Cascadia Code, Consolas, monospace)

**Character:** The pixel face runs the site, the grotesk does the long reading, and the mono holds code.

### Hierarchy
- **Display** (`--type-4`, 75px): the title of the 404 page.
- **Headline** (`--type-3`, 56px; phones 37px): tab and page titles.
- **Section** (`--type-2`, 37px; third level `--type-1h`, 28px): headings inside a page.
- **Title** (`--type-1h`, 28px): panel headings, the site name, the sentence on Home.
- **Label** (`--type-1`, 19px, 1.3): navigation, buttons, chips, tables, dates, intros, captions, menus, panels. Sentence case.
- **Body** (Hanken Grotesk 17px, 1.6): paragraphs, lists and table cells inside lectures and notes.
- **Code** (JetBrains Mono 0.85rem, 1.65): code only.

### Named Rules
**The Whole Pixel Rule.** Jersey 10 draws on a grid of 3/56 em, so it is only sharp at sizes that make its pixels whole. Use the `--type-*` sizes in `styles/base.css`; 28px (1.5 screen pixels) is the one compromise.

**The One Weight Rule.** Jersey 10 has a single weight. It is always 400 with `font-synthesis: none`; a faked bold blurs the pixels.

**The Long Reading Rule.** The pixel face sets everything a visitor scans or clicks (owner, 2026-12-23: "more pixelated"). Paragraphs inside a lecture or a note stay in the grotesk, formulas in KaTeX, code in the mono.

**The Typed As Written Rule.** Ligatures are off in code, so `!=` and `->` look the way they are typed.

## Layout

Home sits in a 74rem measure: the tab title, then the activity field with the filters under it and a 17rem Topics panel beside both (owner, 2026-12-24), then the table across the full width. Below 720px Topics comes between the activity field and the filters. Machine Learning and Math keep Topics to the right of the table. Sections inside a page are 3rem apart.

Learning pages keep the side menu (up to 340px), a body of up to 1200px and a 190px page list.

Every page starts with its title section, where the waves run. It stands in a frame of 2px in Rule (`--line`; owner, 2026-12-24: thinner): the navbar's line on top, a side 32px out from the words left and right, or at the window's edge where there is no room, and a line 28px (`--shore`) below the last line. Beside a left menu, the menu's own line is the left side; beside a page list, the right side stands where the list begins. The rest of the page is plain Ground.

- **Below 1200px:** formula grids go to one column.
- **A list narrower than 1120px:** Topics moves above the table as a wrapped row and drops its blocks. Narrower than 900px, its columns tighten and the number gives way to the subtopic. Narrower than 700px, the table keeps title, difficulty and date.
- **A tab title narrower than 940px:** the facts move under the text and the line goes. Narrower than 560px, logo and button share a row with the words below them. Both of these follow the room the block has, not the window, because the side menu takes some of it.
- **Below 720px:** the navbar takes two rows, the mark and tools above, the four tabs below. The tabs are never hidden behind a menu button (owner, 2026-12-23).
- **Below 480px:** "Machine Learning" is shortened to "ML" in the navbar.

The activity field never shrinks. Its cells stay one size and narrow screens show fewer weeks, always ending at today.

## Elevation & Depth

The system is flat. Depth is tonal: Ground, then Panel, then Wash. Nothing blurs, glows or floats.

### Shadow Vocabulary
- **Pixel frame** (`0 -8px 0 -4px`, `0 8px 0 -4px`, `-8px 0 0 -4px`, `8px 0 0 -4px`, all in `--edge`): four hard bars, each one pixel short of the corner, plus one pixel painted inside every corner. Together the corner steps in twice. Cards (the problem table, Topics, the Lab plates) use the 2px `--line` (owner, 2026-12-24) and difficulty labels 2px pixels; buttons and filters use 4px.

### Named Rules
**The Hard Edge Rule.** `box-shadow` exists only to draw the pixel frame. A blurred shadow is always a mistake.

## Shapes

Every corner is square. The one recurring silhouette is the pixel frame, a rectangle whose corners step in twice. A video or image that fills its frame is clipped to the same steps. Smaller marks are built from whole pixels: the current tab stands on a dotted row of 4px pixels, and rows in a table are parted by a row of 2px dots.

Icons are drawings of 12 by 12 pixels or fewer in `scripts/draw_icons.py`, which writes `styles/icon-shapes.css`. They are used as masks, so an icon takes the colour of its text. The GitHub icon is a cat; the theme switch shows a sun in the dark and a moon in the light; a small arrow points at the menu item under the cursor.

## Components

### Buttons
- **Quiet:** Panel fill in a 4px pixel frame with Ink text: the source button on lecture pages and the buttons in the panels.
- **Round:** a disc of 12 by 12 pixels in Glow, the source button in a tab title.
- **Hover / Focus:** the frame, or the whole disc, turns pink. Focus is a 4px pink outline.

### Chips (filters)
- **Style:** Panel fill, 4px pixel frame. Difficulty chips take their level's colour.
- **State:** selected fills with Ink, or with the level's colour, and flips the text to Ground.
- **How they work:** radio inputs in a form and CSS `:has()`, so they work without a script and with the keyboard. `assets/problem-list.js` adds to them: a choice that would leave the list empty fades to 40% and cannot be picked, and the count is real text that a screen reader announces.
- **Way back:** once a choice is made, a Show all button stands beside the count (a form reset, so it needs no script).

### Activity field (Home, signature)
One cell per day, one column per week, pinned to today (`_templates/activity-field.ejs`). Every day is a grey block of 15px, 5px from the next (owner, 2026-12-24: a smaller calendar, its squares neither tight nor far apart). A solved day is a small pink sun instead, with a bright core and a shaded edge, drawn on a grid twice as fine (owner, 2026-12-24). It grows with the number solved, up to four. Size carries the count (9, 11, 15 and 19px), and nothing that moves changes it. Today has corner marks. One sentence below gives the total, the longest run and the last solve, and gives way to the day under the cursor, such as "23 Dec 2026: 6 solved". It has no legend.

A solved day is a button (`assets/problem-list.js`): it opens that day in the table, starting from every problem of the day. A thin pink frame stays around it, and a Day chip joins the filters to close it again. The calendar is one stop for the Tab key, and arrow keys go from one solved day to the next.

### Tab title (all four tabs, signature)
Drawn after a banner the owner supplied (2026-12-23), by `_templates/tab-head.ejs`: a logo tile over an offset square with loose pixels around it (and none anywhere else in the title: owner, 2026-12-24), a pill, the name, two lines of text, a thin line, what the tab holds with the newest item as a link, and the source button. Each tab has its own logo: a check mark (Problems), a flask (Lab), a neuron with three inputs (Machine Learning), an integral sign (Math). Logos and icons are typed as rows of `x` and `o` in the template, one letter per pixel. The facts count what exists and never compare it with a total. On Home the round button goes to the code on GitHub; elsewhere it opens the source panel.

### Problem table (Home, Machine Learning, Math, signature)
A Panel in a pixel frame: number, title, difficulty, topic, subtopic, date solved, newest first (`_templates/problem-set.ejs`). Each title opens the problem on Deep-ML. The whole row is the link, and hover washes the row and turns the title pink. A click on a column's name sorts by it, a second click turns the order round, and a small arrow shows which way; blanks go last. The footer counts the visible rows (a CSS counter until the script writes the number). Topics is a second filter, and each block under a topic is one solved problem in its difficulty colour. The Machine Learning and Math tabs show the same table with their own solves only; filters and topics that could not narrow anything are left out, and so is the Subtopic column when no listed solve has one.

### Title sea (every page, signature)
Water inside the frame of the title section and nowhere else, drawn in pixels on a 12px grid (`assets/title-sea.js`, which draws the frame too). Still water shows nothing: no dots at rest (owner, 2026-12-24). The cursor pushes water ahead of it and the waves roll outward; a crest lifts, grows and brightens its pixels. A wave runs on behind the letters, so it never leaves a blank patch where they were (owner, 2026-12-24).

What stands in the title section floats on it. While the water moves, the title is cut into its own pixels and the text and buttons into 4px strips, and each piece rises, sinks and dims with the wave under it. That is a drawing: the real elements go transparent in place, so links, selection and screen readers never notice. The real ones come back when the water is calm, and stay in view for keyboard focus and selected text.

It answers only to the pointer (a click or tap sends a ring), stops drawing a few seconds after the last move, and never shows with reduced motion, which leaves the frame alone. A new element in a title section joins `FLOATS` in the script. Drawings with the class `pixel-art` ride too; anything holding another image, icon or formula stays put. Breadcrumbs stay put too, and behind them a wave stops at the grey crest: its tips have the colour of the links.

### Weather (Home)
Clouds drift from left to right across the empty days of the activity field (`assets/home-motion.js`), in patches of about 18 weeks across with 3 or 4 clear weeks between them (owner, 2026-12-24: bigger patches, smaller gaps). An empty day grows and shrinks through five shapes, speck, plus, square, disc and block, a pixel at a time, and its grey blends with the cloud over it (owner, 2026-12-24: smoother); it stays grey, or a greyed rose beside a sun. The sky clears around solved days, whose suns brighten and dim about every 9 seconds, and a day in their light never grows wider than the smallest sun, so an empty day cannot pass for a solved one. The cursor only ever adds (owner, 2026-12-24): days around it fill in and lighten, and fade back over about 3 seconds as it moves on. A grey frame glides to the empty day it is on, since pink belongs to solved days, and a sun under it shines. On each visit the calendar opens with the names of its months and no days (owner, 2026-12-24), and a bank of cloud crosses it in about 4 seconds, from the oldest week to today: each day grows as the bank arrives and then settles into the weather, and the suns rise last, one size at a time, oldest first (owner, 2026-12-24). It waits until the calendar is on screen. Everything is slow (a cloud moves one day in about 3 seconds), with clear sky between clouds, and there is no static, lightning or shaking (owner, 2026-12-24). There is no pause button (owner, 2026-12-24). With reduced motion the plain calendar is there at once and stays still; it also shows without scripts, or after 4 seconds if this one never loads. Out of view the script rests.

### Change of page (every page)
The new page comes up over the old one in 24px blocks, a tenth of them at a time in a fixed shuffled order, in 360ms (`styles/base.css`; the frames are drawn by `scripts/draw_dissolve.py`). Nothing moves, so what both pages share, such as the navbar, seems to stand still. The browser does the work, with no script. A visitor who asks for reduced motion, or whose browser lacks cross-document view transitions, gets a plain change. `_includes/whole-page.html` holds the first drawing of a page until its text is read, so the blocks never show half a page.

### End of a page (every page, an easter egg)
The bottom of a page holds (owner, 2026-12-24). Scrolling on stretches the page by up to 72px over a darker ground (`--end-ground`), stiffer the further it goes, and it springs back when the visitor lets go. In the gap a bar of Ink grows from the middle as the pull does. That is the only hint: no note and no link (owner, 2026-12-24). A scroll that has only just arrived stretches it a little but cannot go through. A harder pull, about ten notches of a wheel in a row or 280px with a finger, fills the bar, and the page shuts like an old screen (owner, 2026-12-24): squashed to a line, the line to a dot, in 0.7s. The pixels of the mark and of the name fly out of the dot in the colours of the site and land in place, and the rest follows in one piece each.

The panel holds the mark, the name, the owner's line of work, the site's line, and one framed row for each way to reach the owner (`_includes/end-of-page.html`). It lists only what the owner has given: no empty rows. It has no "Back to top" (owner, 2026-12-24); scrolling up, dragging the scroll bar up or swiping down opens the page again. The keys that scroll down pull too; Escape or any key up goes back, and so does a button that shows only while it has the focus. The navbar keeps the GitHub link, so nobody needs the panel to reach the owner. With reduced motion the page does not stretch: the bar fills, and the panel takes the page's place at once. Without the script it stays out of the page. The numbers are at the top of `assets/end-of-page.js`.

### Navigation
- **Navbar:** Ground with a 2px rule below, the same `--line` as the title section's frame, which it closes. The lines of the left menu and the footer match it. The mark alone, then the tabs in the pixel face. The name is not written beside it (owner, 2026-12-23); it is the mark's alt text, the browser tab's suffix and the footer.
- **States:** hover, an open menu and the current tab draw a row of pixels underneath, in the tab's ink.
- **Menus:** Panel in a pixel frame with a Speck edge. Below 720px a menu spans the bar.

### Lecture tables
Open rows, no panel: a 4px rule under the header and dots between rows (`_templates/ledger.ejs`).

### Lab plates
A 4:3 image in a pixel frame, with the title and a status pixel that is filled (reproduced), half filled (in progress or partial) or hollow (planned). An empty section shows one sentence and nothing else.

### Formula parts (lecture pages)
`.formula-grid`: one formula per cell, two across. Each part opens with a 4px rule and a pixel title, then the general formula and a Part / Meaning table. A long formula scrolls inside its own cell.

### Study panels
The Notation tab (Machine Learning and Math) and the `</>` source button (round in a tab title, framed under a lecture title) open a flat panel on the right with a 4px edge in the tab's ink. No slide and no shadow; both start closed.

### Mark
Supplied by the owner (2026-12-23) and redrawn on an even grid of 19 by 13 pixels in `scripts/draw_logo.py`, which writes `assets/logo-dark.svg`, `assets/logo-light.svg` and a 16 by 16 `assets/favicon.svg`. It shows at 57 by 39px, 3px to a pixel; any other size has to be a whole multiple of 19 by 13. The near half of the M is Ink in the dark and navy in the light. Its blues and violets belong to the mark and the tab titles (the `--brand-*` tokens): never use them anywhere else.

## Do's and Don'ts

### Do:
- **Do** draw every box with the shared pixel-frame rule in `styles/base.css`, and set `--edge` for its colour.
- **Do** leave a margin of `--px` around a framed box, because the frame is drawn outside it.
- **Do** restate a light-only rule in `theme/dark.scss`: the light stylesheet stays loaded under the dark one.
- **Do** write the difficulty word next to its colour.
- **Do** check both themes; body text must stay at 4.5:1 or better on Ground, Panel and Wash.

### Don't:
- **Don't** use `border-radius`, blurred shadows, glows or gradient fills.
- **Don't** set lecture paragraphs, formulas or code in the pixel face, don't bold it, and don't use it at a size outside `--type-*`.
- **Don't** use a smooth icon or font icon beside the pixel ones; draw it in `scripts/draw_icons.py`.
- **Don't** use green, amber or red for anything but difficulty.
- **Don't** show catalogue totals, planned slots, legends or "Figure 1" captions (owner, 2026-11-22).
- **Don't** add scroll effects, scanlines, flicker or other decorative motion. The exceptions are the title sea, which stays inside the title section (owner, 2026-12-23), the change of page, which only dissolves: no slide, turn or 3D, the slow weather, on Home only (owner, 2026-12-24), and the end of a page, which stretches and shuts when it is pulled (owner, 2026-12-24). The owner tried static, shaking and lightning in the activity field and squares rising in the title section, and left them out.
- **Don't** copy Deep-ML's logo, artwork or problem statements.
- **Don't** edit `problems.yml` (the next sync overwrites it) or give a problem a page here (owner, 2026-12-23).
