// Weather over the activity field on Home. Clouds drift across the empty days, which grow and shrink
// through the shapes of _templates/activity-field.ejs. The sky clears around each solved day, a small
// sun that glows slowly and tints the clouds beside it, and the cursor parts the clouds. All of it is
// slow, with no static (owner, 2026-12-24). Off with reduced motion, and at rest while out of view.
(function () {
  "use strict";

  var PITCH = 26, TOP = 24;      // px from day to day, and above the first row
  var MIDDLE = 10 / PITCH;       // the middle of a day, half of its 20px
  var DRIFT = 0.37;               // weeks the clouds move in a second
  var PULSE = 0.7;               // how fast a sun glows, in radians a second
  var GATHER_S = 5;              // the plain calendar turns into weather this slowly
  var PART_S = 1.2, CLOSE_S = 3; // clouds make way for the cursor, and come back
  var TICK_MS = 150;             // often enough for the slow drift
  var LONGEST_MS = 400;          // after a pause, carry on instead of catching up
  var PLAIN = 0.46;              // cloud that draws a plain square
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
    return Object.assign(sun, { size: Math.min(solved, 4), solved: Math.min(solved, 6), beat: 0 });
  });
  var days = all(".is-idle");

  function away(a, b) { return Math.hypot(a.col - b.col, a.row - b.row); }

  function draw(day, href, look) {
    var next = href + " " + look;
    if (next === day.drawn) return;
    day.drawn = next;
    day.use.setAttribute("href", href);
    day.use.setAttribute("class", look);
  }

  function cloudOver(day) {
    var far = time * DRIFT;
    var large = noise((day.col - far) / 6, day.row / 4 + time * 0.015), small = noise((day.col - far * 0.7) / 2.6 + 90, day.row / 2.2 - time * 0.035 + 40);
    var clear = suns.reduce(function (most, sun) {
      return Math.max(most, Math.exp(-Math.pow(away(day, sun), 2) / (0.8 + sun.solved * 0.35)));
    }, 0);
    var cloud = ease(0.62 * large + 0.38 * small, SKY[0], SKY[1]) - 0.8 * clear;
    if (parted) cloud -= parted * 1.3 * Math.exp(-Math.pow(away(day, last), 2) / 8);
    return PLAIN + (cloud - PLAIN) * ease(time, 0, GATHER_S);
  }

  // How much sunlight falls on a day, from 0 to 1
  function warmth(day) {
    return ease(time, 0, GATHER_S) * suns.reduce(function (most, sun) {
      return Math.max(most, 1 - away(day, sun) / (1.5 + sun.solved * 0.24 + 0.3 * sun.beat));
    }, 0);
  }

  function drawDay(day) {
    var cloud = cloudOver(day), warm = warmth(day), shape = above(cloud, SHAPE_FROM), shade = above(cloud, SHADE_FROM);
    var look = warm > 0.42 ? " haze-near" : warm > 0.12 ? " haze" : shade ? " cloud-" + shade : "";
    draw(day, "#day-" + (warm > 0.42 ? Math.max(shape, 1) : shape), "is-idle" + look);
  }

  function drawSun(sun) {
    sun.beat = Math.sin(time * PULSE + sun.col + sun.row * 2);
    var bright = hand && away(sun, hand) < 0.8 ? 3 : sun.beat > 0.6 ? 2 : sun.beat > -0.3 ? 1 : 0;
    draw(sun, "#sun-" + sun.size + "-" + bright, "is-lit");
  }

  function plain() {
    time = 0;
    parted = 0;
    days.forEach(function (day) { draw(day, "#day-4", "is-idle"); });
    suns.forEach(function (sun) { draw(sun, "#sun-" + sun.size + "-1", "is-lit"); });
  }

  // A timer between frames, so the browser is not woken 60 times a second for a few steps
  function tick(now) {
    var passed = clamp(now - before, 0, LONGEST_MS) / 1000;
    before = now;
    time += passed;
    parted = clamp(parted + (hand ? passed / PART_S : -passed / CLOSE_S), 0, 1);
    suns.forEach(drawSun);
    days.forEach(drawDay);
    timer = setTimeout(nextFrame, TICK_MS);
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

  new IntersectionObserver(function (entries) {
    inView = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(field);
  still.addEventListener("change", update);
})();
