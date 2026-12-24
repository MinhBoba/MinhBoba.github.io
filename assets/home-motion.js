// Weather over the activity field on Home. Clouds drift across the empty days, which grow and shrink
// through the shapes of _templates/activity-field.ejs. The sky clears around each solved day, a small
// sun that glows slowly and tints the clouds beside it. The cursor never clears a day: it fills in and
// lights the days it passes, and frames the one it is on (owner, 2026-12-24). All of it is slow and
// smooth, with no static (owner, 2026-12-24). The calendar opens with the names of its months and no
// days, and a bank of cloud draws those in from the oldest week to today (owner, 2026-12-24);
// styles/problems.css hides the days until this script is here. Off with reduced motion, and at rest while out of view.
(function () {
  "use strict";

  var PITCH = 20, TOP = 24;      // px from day to day, and above the first row
  var MIDDLE = 7.5 / PITCH;      // the middle of a day, half of its 15px
  var DRIFT = 0.37;              // weeks the clouds move in a second
  var PULSE = 0.7;               // how fast a sun glows, in radians a second
  var FILL_S = 0.09, FADE_S = 0.9; // how quickly a day fills in under the cursor, and goes back to the weather
  var REACH = 3.5;               // how far from the cursor days fill in: the square of about 1.9 days
  var TICK_MS = 150;             // often enough for the slow drift; the opening and the cursor use every frame
  var LONGEST_MS = 400;          // after a pause, carry on instead of catching up
  // The opening: a blank calendar, then a bank of cloud crosses it. A day grows as the bank arrives and
  // then settles into the weather; a sun rises behind the bank, one size at a time.
  var BLANK_S = 0.5, CROSS_S = 4, RAGGED_S = 0.6;
  var GROW_S = 0.6, SETTLE_S = 1.6, BANK = 0.9;
  var SUN_LAG_S = 0.6, SUN_GAP_S = 0.35, SUN_STEP_S = 0.3, SUN_SHINE_S = 0.9, SUN_WARM_S = 1.5;
  var OPEN_S = BLANK_S + CROSS_S + RAGGED_S + GROW_S + SETTLE_S;
  var SKY = [0.37, 0.81];        // how much noise it takes for a cloud to start, and to be at its thickest
  // Cloud at which a day is a speck, plus, square, disc and block, with STEPS shapes from each to the next
  var SHAPE_AT = [-0.04, 0.03, 0.12, 0.24, 0.38], STEPS = 3, BLOCK = "#day-12";
  var SHADE = [0.4, 0.88];       // cloud at which a day starts to turn lighter, and is at its lightest
  var WARMTH = [0.05, 0.5];      // the same for sunlight
  var TABLE = 4096;

  var field = document.querySelector(".activity svg");
  if (!field) return;

  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var time = 0, before = 0, weatherAt = 0, timer = 0, frame = 0, going = false, inView = false, resting = false;
  var hand = null, frameMark = field.querySelector(".activity-pointed");

  var table = [];
  for (var i = 0; i < TABLE; i++) table.push(Math.random());

  function clamp(v, low, high) { return Math.max(low, Math.min(high, v)); }
  function ease(v, from, to) { var x = clamp((v - from) / (to - from), 0, 1); return x * x * (3 - 2 * x); }
  function percent(v) { return Math.round(v * 25) * 4 + "%"; }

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
      drawn: { href: use.getAttribute("href"), "class": use.getAttribute("class"), "--cloud": "0%", "--warm": "0%" }
    };
  }
  function all(selector) { return Array.prototype.map.call(field.querySelectorAll(selector), place); }

  var suns = all(".is-lit").map(function (sun) {
    var solved = Number(sun.use.getAttribute("data-solved"));
    return Object.assign(sun, { size: Math.min(solved, 4), solved: Math.min(solved, 6), beat: 0, risen: 0 });
  });
  // lit: how far the cursor has filled a day in, from 0 to 1. want: how far it still has to
  var days = all(".is-idle").map(function (day) { return Object.assign(day, { lit: 0, want: 0 }); });
  // What is written on the calendar: the months, and the corners around today
  var marks = Array.prototype.map.call(field.querySelectorAll(".activity-month, .activity-today"), function (mark) {
    return { mark: mark, col: mark.getBBox().x / PITCH };
  });

  function away(a, b) { return Math.hypot(a.col - b.col, a.row - b.row); }

  // Writes only what changed: a new href makes the browser build the shape again
  function put(item, name, value) {
    if (item.drawn[name] === value) return;
    item.drawn[name] = value;
    if (name.indexOf("--") === 0) item.use.style.setProperty(name, value);
    else item.use.setAttribute(name, value);
  }
  function draw(item, href, look) {
    put(item, "href", href);
    put(item, "class", look);
  }
  function tint(day, cloud, warm) {
    put(day, "--cloud", percent(cloud));
    put(day, "--warm", percent(warm));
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
    // The months are there from the start (owner, 2026-12-24); the corners around today come with it
    marks.forEach(function (item) { item.start = item.mark.matches(".activity-month") ? 0 : reach(item.col) + GROW_S; });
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
    return ease(0.62 * large + 0.38 * small, SKY[0], SKY[1]) - 0.8 * clear;
  }

  function cloudOver(day) {
    var age = time - day.start;
    if (age < GROW_S) return BANK * age / GROW_S;
    var cloud = weather(day);
    return cloud + (BANK - cloud) * (1 - ease(age, GROW_S, GROW_S + SETTLE_S));
  }

  function underHand(day) { return hand ? Math.exp(-Math.pow(away(day, hand), 2) / REACH) : 0; }

  // Fills in to the most the cursor asked for, even if it has moved on, and only then fades.
  // True while there is more to come
  function fill(day, passed) {
    var was = day.lit, now = underHand(day), goal = Math.max(day.want, now);
    if (goal - was > 0.02) {
      day.lit += (goal - was) * (1 - Math.exp(-passed / FILL_S));
      return true;
    }
    var left = was * Math.exp(-passed / FADE_S);
    day.want = 0;
    day.lit = Math.max(now, left > 0.03 ? left : 0);
    return day.lit !== was;
  }

  // How much sunlight falls on a day, from 0 to 1
  function warmth(day) {
    return suns.reduce(function (most, sun) {
      return Math.max(most, sun.risen * (1 - away(day, sun) / (1.5 + sun.solved * 0.24 + 0.3 * sun.beat)));
    }, 0);
  }

  // The shape for this much cloud, counted in steps from the speck
  function shapeOf(cloud) {
    var next = SHAPE_AT.findIndex(function (from) { return cloud < from; });
    if (next < 0) return STEPS * (SHAPE_AT.length - 1);
    if (next === 0) return 0;
    return Math.floor(STEPS * (next - 1 + (cloud - SHAPE_AT[next - 1]) / (SHAPE_AT[next] - SHAPE_AT[next - 1])));
  }

  function drawDay(day) {
    if (time < day.start) return draw(day, "#day-0", "is-idle is-blank");
    var sky = cloudOver(day), cloud = sky + Math.max(1 - sky, 0) * day.lit; // the cursor only ever adds
    var warm = warmth(day), shape = shapeOf(cloud);
    draw(day, "#day-" + (warm > 0.42 ? Math.max(shape, STEPS) : shape), "is-idle");
    tint(day, ease(cloud, SHADE[0], SHADE[1]), ease(warm, WARMTH[0], WARMTH[1]));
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

  // The frame glides to the empty day under the cursor. A solved day answers with its rays instead
  function drawFrame() {
    var on = hand && days.find(function (day) { return day.col === hand.day && day.row === hand.weekday; });
    var show = Boolean(on) && (still.matches || time >= on.start);
    frameMark.classList.toggle("is-gliding", show && frameMark.classList.contains("is-on"));
    frameMark.classList.toggle("is-on", show);
    if (show) frameMark.style.transform = "translate(" + on.col * PITCH + "px, " + (TOP + on.row * PITCH) + "px)";
  }

  function drawAll() {
    suns.forEach(drawSun);
    days.forEach(drawDay);
    if (time > OPEN_S + 1) return;
    drawMarks();
    drawFrame(); // the day under a waiting cursor has only now been drawn
  }

  // The still calendar. If motion is allowed again later, the weather goes on without the opening
  function plain() {
    time = Math.max(time, 2 * OPEN_S);
    drawMarks();
    days.forEach(function (day) {
      day.lit = day.want = 0;
      draw(day, BLOCK, "is-idle");
      tint(day, 0, 0);
    });
    suns.forEach(function (sun) { draw(sun, "#sun-" + sun.size + "-1", "is-lit"); });
  }

  // Days the cursor has lit move on every frame, and so does the opening. The weather needs only a few
  // steps a second, so with nothing else to do a timer lets the browser rest between them.
  function tick(now) {
    var passed = clamp(now - before, 0, LONGEST_MS) / 1000;
    before = now;
    time += passed;
    var filling = days.filter(function (day) { return fill(day, passed); });
    if (time < OPEN_S || !filling.length || now - weatherAt >= TICK_MS) {
      weatherAt = now;
      drawAll();
    } else filling.forEach(drawDay);
    resting = time >= OPEN_S && !filling.length;
    if (resting) timer = setTimeout(nextFrame, TICK_MS);
    else nextFrame();
  }

  function nextFrame() { frame = requestAnimationFrame(tick); }

  // The cursor does not wait for the weather's next step
  function wake() {
    if (!going || !resting) return;
    resting = false;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    before = performance.now();
    nextFrame();
  }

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
    var x = (event.clientX - box.left) / PITCH, y = (event.clientY - box.top - TOP) / PITCH;
    hand = { col: x - MIDDLE, row: y - MIDDLE, day: Math.floor(x), weekday: Math.floor(y) };
    if (!still.matches) days.forEach(function (day) { day.want = Math.max(day.want, underHand(day)); });
    drawFrame();
    wake();
  });
  ["pointerleave", "pointercancel"].forEach(function (name) {
    field.addEventListener(name, function () {
      hand = null;
      drawFrame();
      wake();
    });
  });

  schedule();
  // A calendar that already shows, because this script came late, must not go blank again
  if (getComputedStyle(field.querySelector("g > use")).visibility === "visible") time = 2 * OPEN_S;
  if (!still.matches) drawAll();
  field.classList.add("is-ready");

  new IntersectionObserver(function (entries) {
    inView = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(field);
  still.addEventListener("change", update);
  window.addEventListener("resize", drawMarks);
})();
