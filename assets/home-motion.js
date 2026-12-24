// Weather over the activity field on Home. Clouds drift across the empty days, which grow and shrink
// through the shapes of _templates/activity-field.ejs. The sky clears around each solved day, a small
// sun that glows slowly and tints the clouds beside it, and the cursor parts the clouds. All of it is
// slow, with no static (owner, 2026-12-24). The calendar opens blank, and a bank of cloud draws it in
// from the oldest week to today (owner, 2026-12-24); styles/problems.css keeps it blank until this
// script is here. Off with reduced motion, and at rest while out of view.
(function () {
  "use strict";

  var PITCH = 20, TOP = 24;      // px from day to day, and above the first row
  var MIDDLE = 7.5 / PITCH;      // the middle of a day, half of its 15px
  var DRIFT = 0.37;              // weeks the clouds move in a second
  var PULSE = 0.7;               // how fast a sun glows, in radians a second
  var PART_S = 1.2, CLOSE_S = 3; // clouds make way for the cursor, and come back
  var TICK_MS = 150;             // often enough for the slow drift
  var LONGEST_MS = 400;          // after a pause, carry on instead of catching up
  // The opening: a blank calendar, then a bank of cloud crosses it. A day grows as the bank arrives and
  // then settles into the weather; a sun rises behind the bank, one size at a time.
  var BLANK_S = 0.5, CROSS_S = 4, RAGGED_S = 0.6;
  var GROW_S = 0.6, SETTLE_S = 1.6, BANK = 0.9;
  var SUN_LAG_S = 0.6, SUN_GAP_S = 0.35, SUN_STEP_S = 0.3, SUN_SHINE_S = 0.9, SUN_WARM_S = 1.5;
  var OPEN_TICK_MS = 80;         // smoother than the drift needs, for the opening only
  var OPEN_S = BLANK_S + CROSS_S + RAGGED_S + GROW_S + SETTLE_S;
  var SKY = [0.37, 0.81];        // how much noise it takes for a cloud to start, and to be at its thickest
  // Cloud at which each shape and each shade starts, thinnest first
  var SHAPE_FROM = [0.03, 0.12, 0.24, 0.38], SHADE_FROM = [0.54, 0.7, 0.86];
  var TABLE = 4096;

  var field = document.querySelector(".activity svg");
  if (!field) return;

  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var time = 0, before = 0, timer = 0, frame = 0, going = false, inView = false;
  var hand = null, parted = 0, last = { col: 0, row: 0 };

  var table = [];
  for (var i = 0; i < TABLE; i++) table.push(Math.random());

  function clamp(v, low, high) { return Math.max(low, Math.min(high, v)); }
  function ease(v, from, to) { var x = clamp((v - from) / (to - from), 0, 1); return x * x * (3 - 2 * x); }
  function above(v, limits) { return limits.filter(function (limit) { return v > limit; }).length; }

  function grain(x, y) { return table[(((x * 73 + y * 151) % TABLE) + TABLE) % TABLE]; }

  // Smooth noise from 0 to 1
  function noise(x, y) {
    var a = Math.floor(x), b = Math.floor(y), u = ease(x - a, 0, 1), v = ease(y - b, 0, 1);
    return (grain(a, b) * (1 - u) + grain(a + 1, b) * u) * (1 - v) + (grain(a, b + 1) * (1 - u) + grain(a + 1, b + 1) * u) * v;
  }

  function place(use) {
    return {
      use: use,
      col: Number(use.getAttribute("x")) / PITCH,
      row: (Number(use.getAttribute("y")) - TOP) / PITCH,
      drawn: use.getAttribute("href") + " " + use.getAttribute("class")
    };
  }
  function all(selector) { return Array.prototype.map.call(field.querySelectorAll(selector), place); }

  var suns = all(".is-lit").map(function (sun) {
    var solved = Number(sun.use.getAttribute("data-solved"));
    return Object.assign(sun, { size: Math.min(solved, 4), solved: Math.min(solved, 6), beat: 0, risen: 0 });
  });
  var days = all(".is-idle");
  // What is written on the calendar: the months, and the corners around today
  var marks = Array.prototype.map.call(field.querySelectorAll(".activity-month, .activity-today"), function (mark) {
    return { mark: mark, col: mark.getBBox().x / PITCH };
  });

  function away(a, b) { return Math.hypot(a.col - b.col, a.row - b.row); }

  function draw(day, href, look) {
    var next = href + " " + look;
    if (next === day.drawn) return;
    day.drawn = next;
    day.use.setAttribute("href", href);
    day.use.setAttribute("class", look);
  }

  // CSS clips the oldest weeks, so how many show depends on the width
  function weeksShown() { return Math.floor(field.parentNode.clientWidth / PITCH); }
  function oldestShown() { return Math.round(field.width.baseVal.value / PITCH) - weeksShown(); }

  // When the bank reaches a week: the oldest one in view first, today last
  function schedule() {
    var oldest = oldestShown(), shown = weeksShown();
    function reach(col) { return BLANK_S + CROSS_S * clamp((col - oldest) / shown, 0, 1); }
    days.forEach(function (day) { day.start = reach(day.col) + RAGGED_S * Math.random(); });
    // Suns rise one after another, oldest first, and closer together when there are many
    var gap = Math.min(SUN_GAP_S, 1 / Math.max(suns.length, 1)), next = 0;
    suns.forEach(function (sun) {
      sun.start = Math.max(reach(sun.col) + SUN_LAG_S, next);
      next = sun.start + gap;
    });
    marks.forEach(function (item) { item.start = reach(item.col) + GROW_S; });
  }

  // A month that starts before the oldest week in view would show only the end of its name
  function drawMarks() {
    var oldest = oldestShown();
    marks.forEach(function (item) { item.mark.classList.toggle("is-blank", time < item.start || item.col < oldest - 0.5); });
  }

  function weather(day) {
    var far = time * DRIFT;
    var large = noise((day.col - far) / 6, day.row / 4 + time * 0.015), small = noise((day.col - far * 0.7) / 2.6 + 90, day.row / 2.2 - time * 0.035 + 40);
    var clear = suns.reduce(function (most, sun) {
      return Math.max(most, sun.risen * Math.exp(-Math.pow(away(day, sun), 2) / (0.8 + sun.solved * 0.35)));
    }, 0);
    var cloud = ease(0.62 * large + 0.38 * small, SKY[0], SKY[1]) - 0.8 * clear;
    if (parted) cloud -= parted * 1.3 * Math.exp(-Math.pow(away(day, last), 2) / 8);
    return cloud;
  }

  function cloudOver(day) {
    var age = time - day.start;
    if (age < GROW_S) return BANK * age / GROW_S;
    var cloud = weather(day);
    return cloud + (BANK - cloud) * (1 - ease(age, GROW_S, GROW_S + SETTLE_S));
  }

  // How much sunlight falls on a day, from 0 to 1
  function warmth(day) {
    return suns.reduce(function (most, sun) {
      return Math.max(most, sun.risen * (1 - away(day, sun) / (1.5 + sun.solved * 0.24 + 0.3 * sun.beat)));
    }, 0);
  }

  function drawDay(day) {
    if (time < day.start) return draw(day, "#day-0", "is-idle is-blank");
    var cloud = cloudOver(day), warm = warmth(day), shape = above(cloud, SHAPE_FROM), shade = above(cloud, SHADE_FROM);
    var look = warm > 0.42 ? " haze-near" : warm > 0.12 ? " haze" : shade ? " cloud-" + shade : "";
    draw(day, "#day-" + (warm > 0.42 ? Math.max(shape, 1) : shape), "is-idle" + look);
  }

  function drawSun(sun) {
    var age = time - sun.start, rising = sun.size * SUN_STEP_S;
    sun.risen = ease(age, 0, SUN_WARM_S);
    if (age < 0) return draw(sun, "#sun-1-0", "is-lit is-blank");
    if (age < rising) return draw(sun, "#sun-" + Math.min(sun.size, 1 + Math.floor(age / SUN_STEP_S)) + "-2", "is-lit");
    sun.beat = Math.sin(time * PULSE + sun.col + sun.row * 2);
    var bright = age < rising + SUN_SHINE_S || (hand && away(sun, hand) < 0.8) ? 3 : sun.beat > 0.6 ? 2 : sun.beat > -0.3 ? 1 : 0;
    draw(sun, "#sun-" + sun.size + "-" + bright, "is-lit");
  }

  function drawAll() {
    suns.forEach(drawSun);
    days.forEach(drawDay);
    if (time < OPEN_S + 1) drawMarks();
  }

  // The still calendar. If motion is allowed again later, the weather goes on without the opening
  function plain() {
    time = Math.max(time, 2 * OPEN_S);
    parted = 0;
    drawMarks();
    days.forEach(function (day) { draw(day, "#day-4", "is-idle"); });
    suns.forEach(function (sun) { draw(sun, "#sun-" + sun.size + "-1", "is-lit"); });
  }

  // A timer between frames, so the browser is not woken 60 times a second for a few steps
  function tick(now) {
    var passed = clamp(now - before, 0, LONGEST_MS) / 1000;
    before = now;
    time += passed;
    parted = clamp(parted + (hand ? passed / PART_S : -passed / CLOSE_S), 0, 1);
    drawAll();
    timer = setTimeout(nextFrame, time < OPEN_S ? OPEN_TICK_MS : TICK_MS);
  }

  function nextFrame() { frame = requestAnimationFrame(tick); }

  function update() {
    var go = inView && !still.matches;
    if (still.matches) plain();
    if (go === going) return;
    going = go;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (!go) return;
    before = performance.now();
    nextFrame();
  }

  field.addEventListener("pointermove", function (event) {
    var box = field.getBoundingClientRect();
    hand = last = { col: (event.clientX - box.left) / PITCH - MIDDLE, row: (event.clientY - box.top - TOP) / PITCH - MIDDLE };
  });
  ["pointerleave", "pointercancel"].forEach(function (name) {
    field.addEventListener(name, function () { hand = null; });
  });

  schedule();
  // A calendar that already shows, because this script came late, must not go blank again
  if (getComputedStyle(field).visibility === "visible") time = 2 * OPEN_S;
  if (!still.matches) drawAll();
  field.classList.add("is-ready");

  new IntersectionObserver(function (entries) {
    inView = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(field);
  still.addEventListener("change", update);
  window.addEventListener("resize", drawMarks);
})();
