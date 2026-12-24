// The title sea: a sheet of pixels behind the title section of every page, and only there.
// The cursor shoves water forward like the bow of a boat, a crest ahead and a trough behind,
// and the waves roll outward and bob (the 2D wave equation, one height per cell).
//
// What stands in the title section floats on it. While the water moves, the title, the text
// and the buttons are drawn here in small tiles that rise and sink with the waves, and the
// real elements underneath go transparent. They never move, so clicks, links, selection and
// screen readers work as usual. Once the water is calm they take over again and drawing stops.
//
// Nothing moves until the visitor does, and nothing moves at all with reduced motion.
(function () {
  "use strict";

  // ---- What belongs to the title section ----------------------------------
  var ZONES = ".tab-head, #title-block-header, main.content > p > .tab-intro";
  var FLOATS = "h1, .subtitle, .quarto-category, .description, .quarto-title-meta, .mj-edit-toggle, .tab-intro, .tab-logo, .tab-badge, .tab-text, .tab-line, .tab-facts, .tab-source, .tab-sparks";
  var KEPT = ".breadcrumb-item";         // stays put
  var UNDRAWABLE = "img, svg:not(.pixel-art), canvas, video, .katex"; // a float holding one of these stays put too

  // ---- Water --------------------------------------------------------------
  var PITCH = 12;           // CSS px between pixels
  var UNIT = 2;             // CSS px; every size and shift is a whole number of these
  var PAD = 8;              // cells beyond the edge, where waves fade instead of bouncing
  var STEP_MS = 1000 / 60;
  var MAX_STEPS = 4;        // after a slow frame, drop time rather than fall behind
  var TENSION = 0.16;       // wave speed; the simulation is stable below 0.5
  var DAMPING = 0.988;      // share of the motion kept at each step
  var LEVEL = 0.006;        // pull back to level; sets how fast the water bobs
  var EDGE_DAMPING = 0.85;
  var PUSH = 0.2;          // how hard the cursor presses, per stamp
  var RING = 3;             // pushes per side for a click or a tap
  var STAMP_PX = 8;         // one stamp for every 8px the cursor travels
  var WAKE = 5;             // cells; radius of the push around the cursor
  var JUMP_PX = 400;        // a longer gap means the cursor came back somewhere else
  var CALM = 0.02;

  // ---- What the water moves -------------------------------------------------
  var LIFT = 10;            // units a full crest raises what floats
  var DRIFT = 5;            // units a steep slope pushes the title's pixels sideways
  var SINK = 0.5;           // how much a full trough dims what floats
  var STRIP_PX = 4;         // text and buttons move in strips this wide
  var TITLE_GRID = 3 / 56;  // titles move in tiles the size of the face's own pixels, 3/56 em, or STRIP_PX if larger
  // Height at which each look of a sheet pixel starts, its size in units and its colour
  var LOOKS = [
    { from: 0.55, size: 5, colour: "foam" },
    { from: 0.34, size: 4, colour: "foam" },
    { from: 0.18, size: 3, colour: "crest" },
    { from: 0.06, size: 2, colour: "swell" },
    { from: -0.12, size: 1, colour: "rest" },
    { from: -Infinity, size: 1, colour: "trough" }
  ];
  // What stands on a cell at rest. Still water leaves room for both; a wave runs on behind them, or it
  // would leave a blank patch where the letters were. Behind what stays put it never reaches the foam,
  // which has the colour of the links there.
  var FLOATING = 1, STANDING = 2;
  var CREST = LOOKS[2];

  var content = document.getElementById("quarto-content");
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (!content || !ctx || window.matchMedia("(forced-colors: active)").matches) return;
  if (!("fontBoundingBoxAscent" in TextMetrics.prototype)) return; // too old to copy text in the right place
  canvas.id = "title-sea";
  canvas.setAttribute("aria-hidden", "true");

  var root = document.documentElement;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ink = document.createElement("canvas"); // the title section as it looks at rest
  var pen = ink.getContext("2d");
  var colours = {};
  var box = { left: 0, top: 0, width: 0, height: 0 }; // the title section, in page px
  var ratio = 1, cols = 0, rows = 0, line = 1;
  var height = new Float32Array(0), speed = new Float32Array(0);
  var taken = new Uint8Array(0);   // FLOATING or STANDING where text or a button covers the cell at rest
  var floats = [], pieces = [];
  var origin = { x: 0, y: 0 };     // from the window's px, when the copy was made, to the section's
  var lifted = false, dirty = true;
  var last = null, down = null;    // where the pointer was, and where it was pressed
  var frame = 0, before = 0, owed = 0;

  function all(selector, within) {
    return Array.prototype.filter.call((within || content).querySelectorAll(selector), function (el) {
      return el.getClientRects().length > 0;
    });
  }

  // ---- Geometry -------------------------------------------------------------
  // From the left menu to the page list (or the window's edges), and from the navbar to a
  // strip of water below the last line of the title section.
  function measure() {
    var zones = all(ZONES);
    if (!zones.length) return null;
    var wide = window.matchMedia("(min-width: 992px)").matches;
    var menu = wide && all("#quarto-sidebar")[0];
    var list = wide && all("#quarto-margin-sidebar").filter(function (el) { return el.querySelector("a"); })[0];
    var shore = parseFloat(getComputedStyle(root).getPropertyValue("--shore")) || 0;
    var left = menu ? menu.getBoundingClientRect().right : 0;
    var right = list ? list.getBoundingClientRect().left : root.clientWidth;
    var top = content.getBoundingClientRect().top;
    var bottom = Math.max.apply(null, zones.map(function (el) { return el.getBoundingClientRect().bottom; })) + shore;
    // On whole screen pixels, or the browser stretches the sheet a hair and everything on it blurs
    var dots = window.devicePixelRatio || 1, snap = function (v) { return Math.round(v * dots) / dots; };
    left = snap(left + window.scrollX);
    top = snap(top + window.scrollY);
    return { left: left, top: top, width: snap(right + window.scrollX) - left, height: snap(bottom + window.scrollY) - top };
  }

  function layout() {
    var next = measure();
    canvas.hidden = !next;
    if (!next) return;
    var nextRatio = window.devicePixelRatio || 1;
    var same = nextRatio === ratio && canvas.width && ["left", "top", "width", "height"].every(function (k) { return next[k] === box[k]; });
    if (!same) {
      box = next;
      ratio = nextRatio;
      ["left", "top", "width", "height"].forEach(function (k) { canvas.style[k] = box[k] + "px"; });
      [canvas, ink].forEach(function (c) { c.width = Math.round(box.width * ratio); c.height = Math.round(box.height * ratio); });
      cols = Math.ceil(box.width / PITCH) + 2 * PAD;
      rows = Math.ceil(box.height / PITCH) + 2 * PAD;
      height = new Float32Array(cols * rows);
      speed = new Float32Array(cols * rows);
    }
    line = Math.max(1, Math.round(parseFloat(getComputedStyle(root).getPropertyValue("--px")) * ratio)); // the rule that closes the section
    readColours();
    copyTitle();
    findTaken();
    draw();
  }

  function readColours() {
    ["trough", "rest", "swell", "crest", "foam"].forEach(function (name) {
      canvas.style.color = "var(--sea-" + name + ")"; // read back as a plain colour the canvas accepts
      colours[name] = getComputedStyle(canvas).color;
    });
    canvas.style.color = "var(--mj-rule)";
    colours.rule = getComputedStyle(canvas).color;
  }

  // ---- A copy of the title section, to cut into tiles -------------------------
  function copyTitle() {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, ink.width, ink.height);
    origin = { x: window.scrollX - box.left, y: window.scrollY - box.top };
    pen.setTransform(ratio, 0, 0, ratio, origin.x * ratio, origin.y * ratio);
    floats.forEach(function (el) { el.classList.remove("sea-float"); });
    pieces = [];
    floats = all(FLOATS).filter(function (el) {
      return el.closest(ZONES) && !el.querySelector(UNDRAWABLE) && !el.parentElement.closest(FLOATS);
    });
    floats.forEach(function (el) { el.classList.add("sea-float"); copyElement(el, null, {}); });
  }

  // A filled or framed element is one piece with everything on it; loose text is one piece per line
  function copyElement(el, piece, lines) {
    var style = getComputedStyle(el);
    if (style.visibility === "hidden" || !el.getClientRects().length) return;
    if (el.matches("svg")) { copyDrawing(el); return; }
    var filled = !/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor);
    if (filled || style.boxShadow !== "none") piece = copyBox(el, style, filled, piece);
    Array.prototype.forEach.call(el.childNodes, function (node) {
      if (node.nodeType === 1) copyElement(node, piece, lines);
      else if (node.nodeType === 3) copyText(node, style, piece, lines, el);
    });
  }

  function addPiece(left, top, right, bottom, tile) {
    var piece = { left: left, top: top, right: right, bottom: bottom, tile: tile };
    pieces.push(piece);
    return piece;
  }

  // "rgb(…) 0px -8px 0px -4px, …" -> [{ colour, x, y, spread }]
  function parseShadows(text) {
    return text === "none" ? [] : text.split(/,(?![^(]*\))/).map(function (part) {
      var n = part.replace(/^.*\)/, "").match(/-?[\d.]+(?=px)/g).map(Number);
      return { colour: part.match(/[a-z]+\([^)]*\)/)[0], x: n[0], y: n[1], spread: n[3] };
    });
  }

  // Browsers put the edges of a box on whole screen pixels; the copy has to do the same
  function snapped(el) {
    var r = el.getBoundingClientRect(), snap = function (v) { return Math.round(v * ratio) / ratio; };
    var left = snap(r.left), top = snap(r.top), right = snap(r.right), bottom = snap(r.bottom);
    return { left: left, top: top, right: right, bottom: bottom, width: right - left, height: bottom - top };
  }

  function copyBox(el, style, filled, piece) {
    var r = snapped(el), bars = parseShadows(style.boxShadow);
    var reach = bars.reduce(function (most, s) { return Math.max(most, Math.max(Math.abs(s.x), Math.abs(s.y)) + s.spread); }, 0);
    bars.forEach(function (s) {
      pen.fillStyle = s.colour;
      pen.fillRect(r.left + s.x - s.spread, r.top + s.y - s.spread, r.width + 2 * s.spread, r.height + 2 * s.spread);
    });
    pen.clearRect(r.left, r.top, r.width, r.height);
    if (filled) { pen.fillStyle = style.backgroundColor; pen.fillRect(r.left, r.top, r.width, r.height); }
    if (bars.length && bars[0].spread < 0) { // the pixel frame's inner corners (styles/base.css)
      var size = -bars[0].spread;
      pen.fillStyle = bars[0].colour;
      [[r.left, r.top], [r.right - size, r.top], [r.left, r.bottom - size], [r.right - size, r.bottom - size]]
        .forEach(function (corner) { pen.fillRect(corner[0], corner[1], size, size); });
    }
    return piece || addPiece(r.left - reach, r.top - reach, r.right + reach, r.bottom + reach, null);
  }

  // An inline drawing (class pixel-art): paths made of blocks, "Mx yhWvH...", each in one plain colour
  function copyDrawing(svg) {
    var r = svg.getBoundingClientRect(), scale = r.width / svg.viewBox.baseVal.width * ratio;
    var left = Math.round(r.left * ratio), top = Math.round(r.top * ratio);
    svg.querySelectorAll("path").forEach(function (path) {
      var block = /M(\d+) (\d+)h(\d+)v(\d+)/g, match;
      pen.fillStyle = getComputedStyle(path).fill;
      while ((match = block.exec(path.getAttribute("d")))) {
        var x = +match[1], y = +match[2];
        var x0 = Math.round(x * scale), y0 = Math.round(y * scale);
        var x1 = Math.round((x + +match[3]) * scale), y1 = Math.round((y + +match[4]) * scale);
        pen.fillRect((left + x0) / ratio, (top + y0) / ratio, (x1 - x0) / ratio, (y1 - y0) / ratio);
      }
    });
    addPiece(r.left, r.top, r.right, r.bottom, svg.matches(".tab-logo") ? STRIP_PX : null);
  }

  function copyText(node, style, piece, lines, el) {
    var words = /\S+/g, range = document.createRange(), match, before = null;
    var link = el.closest("a"), underline = link && getComputedStyle(link);
    if (underline && underline.textDecorationLine !== "underline") underline = null;
    pen.font = style.fontStyle + " " + style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    pen.fillStyle = style.color;
    var tile = el.closest("h1") ? Math.max(STRIP_PX, parseFloat(style.fontSize) * TITLE_GRID) : null;
    while ((match = words.exec(node.data))) {
      var parts = wordRects(range, node, match.index, match[0]);
      for (var i = 0; i < parts.length; i++) {
        var text = parts[i].text, r = parts[i].rect, m = pen.measureText(text), base = r.top + m.fontBoundingBoxAscent;
        if (underline) before = copyUnderline(underline, style, r, base, before);
        pen.fillText(text, r.left, base);
        if (piece) continue;
        var key = Math.round(base), line = lines[key] || (lines[key] = addPiece(r.left, base, r.right, base, tile));
        line.left = Math.min(line.left, r.left - UNIT);
        line.right = Math.max(line.right, r.right + UNIT);
        line.top = Math.min(line.top, base - m.actualBoundingBoxAscent - 1);
        line.bottom = Math.max(line.bottom, base + m.actualBoundingBoxDescent + 1, underline ? before.bottom : 0);
      }
    }
  }

  // The line under one word of a link, reaching back to the word before it on the same line
  function copyUnderline(underline, style, r, base, before) {
    var left = before && before.base === base ? before.right : r.left;
    var whole = function (v) { return Math.round(v * ratio) / ratio; }; // browsers put the text and its line on whole screen pixels
    var top = whole(base) + whole(parseFloat(underline.textUnderlineOffset)), thick = whole(parseFloat(underline.textDecorationThickness) || 1);
    pen.fillStyle = underline.textDecorationColor;
    pen.fillRect(left, top, r.right - left, thick);
    pen.fillStyle = style.color;
    return { base: base, right: r.right, bottom: top + thick };
  }

  // A word is one box, unless the line breaks inside it: then letter by letter
  function wordRects(range, node, start, word) {
    range.setStart(node, start);
    range.setEnd(node, start + word.length);
    var rects = range.getClientRects();
    if (rects.length === 1) return [{ text: word, rect: rects[0] }];
    return Array.from(word).map(function (letter, i) {
      range.setStart(node, start + i);
      range.setEnd(node, start + i + 1);
      return { text: letter, rect: range.getClientRects()[0] };
    }).filter(function (part) { return part.rect; });
  }

  // Shrink the copy to one pixel per cell: a cell that keeps any ink has something standing on it
  function findTaken() {
    var small = document.createElement("canvas"), wide = cols - 2 * PAD, tall = rows - 2 * PAD, SCALE = 4;
    small.width = wide * SCALE;
    small.height = tall * SCALE;
    var s = small.getContext("2d", { willReadFrequently: true });
    s.imageSmoothingQuality = "high";
    s.drawImage(ink, 0, 0, wide * PITCH * ratio, tall * PITCH * ratio, 0, 0, small.width, small.height);
    var data = s.getImageData(0, 0, small.width, small.height).data;
    taken = new Uint8Array(cols * rows);
    for (var i = 3; i < data.length; i += 4) {
      if (data[i] < 24) continue;
      var n = (i - 3) / 4, x = Math.floor((n % small.width) / SCALE), y = Math.floor(n / small.width / SCALE);
      taken[(y + PAD) * cols + x + PAD] = FLOATING;
    }
    all(KEPT).concat(all(FLOATS).filter(function (el) { return el.querySelector(UNDRAWABLE); })).forEach(markStanding);
  }

  function markStanding(el) {
    var r = el.getBoundingClientRect();
    var cell = function (v, most) { return Math.max(0, Math.min(most, v / PITCH + PAD)); };
    var left = Math.floor(cell(r.left + origin.x, cols)), right = Math.ceil(cell(r.right + origin.x, cols));
    var top = Math.floor(cell(r.top + origin.y, rows)), bottom = Math.ceil(cell(r.bottom + origin.y, rows));
    for (var y = top; y < bottom; y++) taken.fill(STANDING, y * cols + left, y * cols + right);
  }

  // ---- Drawing ----------------------------------------------------------------
  function heightAt(x, y) { // page-section px, smoothed between cells
    var gx = Math.max(0, Math.min(cols - 1.001, x / PITCH - 0.5 + PAD)), gy = Math.max(0, Math.min(rows - 1.001, y / PITCH - 0.5 + PAD));
    var cx = Math.floor(gx), cy = Math.floor(gy), fx = gx - cx, fy = gy - cy, i = cy * cols + cx;
    return (height[i] * (1 - fx) + height[i + 1] * fx) * (1 - fy) + (height[i + cols] * (1 - fx) + height[i + cols + 1] * fx) * fy;
  }

  function lookOf(h) {
    for (var i = 0; i < LOOKS.length; i++) if (h >= LOOKS[i].from) return LOOKS[i];
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSheet();
    if (lifted) pieces.forEach(drawPiece);
    ctx.fillStyle = colours.rule;
    ctx.fillRect(0, canvas.height - line, canvas.width, line);
  }

  function drawSheet() {
    var unit = Math.max(1, Math.round(UNIT * ratio)), current = ""; // whole device pixels keep the edges hard
    for (var y = PAD; y < rows - PAD; y++) {
      for (var x = PAD; x < cols - PAD; x++) {
        var i = y * cols + x;
        var look = lookOf(height[i]);
        if (taken[i] && look.colour === "rest") continue;
        if (taken[i] === STANDING && look.colour === "foam") look = CREST;
        var size = look.size * unit;
        if (look.colour !== current) { current = look.colour; ctx.fillStyle = colours[current]; }
        ctx.fillRect(
          Math.round((x - PAD + 0.5) * PITCH * ratio - size / 2),
          Math.round((y - PAD + 0.5) * PITCH * ratio - size / 2) - Math.round(height[i] * LIFT / 2) * unit,
          size, size
        );
      }
    }
  }

  function drawPiece(piece) {
    var unit = Math.max(1, Math.round(UNIT * ratio));
    var left = piece.left + origin.x, top = piece.top + origin.y;
    var wide = piece.right - piece.left, tall = piece.bottom - piece.top;
    var stepX = piece.tile || STRIP_PX, stepY = piece.tile || tall;
    for (var y = 0; y < tall; y += stepY) {
      for (var x = 0; x < wide; x += stepX) {
        var midX = left + x + stepX / 2, midY = top + y + stepY / 2, h = heightAt(midX, midY);
        var drift = piece.tile ? Math.round((heightAt(midX - PITCH, midY) - heightAt(midX + PITCH, midY)) * DRIFT) * unit : 0;
        var sx = Math.round((left + x) * ratio), sy = Math.round((top + y) * ratio);
        var sw = Math.round((left + Math.min(x + stepX, wide)) * ratio) - sx, sh = Math.round((top + Math.min(y + stepY, tall)) * ratio) - sy;
        if (sw < 1 || sh < 1) continue;
        ctx.globalAlpha = h < 0 ? 1 + h * SINK : 1;
        ctx.drawImage(ink, sx, sy, sw, sh, sx + drift, sy - Math.round(h * LIFT) * unit, sw, sh);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---- Water --------------------------------------------------------------------
  // One step of the wave equation. Returns the largest movement, to know when the sea is calm.
  function step() {
    var most = 0, x, y, i;
    for (y = 1; y < rows - 1; y++) {
      for (x = 1; x < cols - 1; x++) {
        i = y * cols + x;
        var pull = height[i - 1] + height[i + 1] + height[i - cols] + height[i + cols] - 4 * height[i];
        speed[i] = (speed[i] + pull * TENSION - height[i] * LEVEL) * DAMPING;
      }
    }
    for (y = 1; y < rows - 1; y++) {
      for (x = 1; x < cols - 1; x++) {
        i = y * cols + x;
        if (x < PAD || y < PAD || x >= cols - PAD || y >= rows - PAD) speed[i] *= EDGE_DAMPING;
        height[i] = Math.max(-1, Math.min(1, height[i] + speed[i]));
        most = Math.max(most, Math.abs(height[i]), Math.abs(speed[i]));
      }
    }
    return most;
  }

  // (dx, dy) is the direction of travel. The push adds as much water ahead as it takes from behind.
  function press(px, py, dx, dy) {
    var cx = px / PITCH - 0.5 + PAD, cy = py / PITCH - 0.5 + PAD, reach = Math.ceil(WAKE * 2);
    for (var y = Math.max(1, Math.round(cy) - reach); y <= Math.min(rows - 2, Math.round(cy) + reach); y++) {
      for (var x = Math.max(1, Math.round(cx) - reach); x <= Math.min(cols - 2, Math.round(cx) + reach); x++) {
        var ax = (x - cx) / WAKE, ay = (y - cy) / WAKE;
        speed[y * cols + x] += PUSH * (ax * dx + ay * dy) * Math.exp(-ax * ax - ay * ay);
      }
    }
  }

  // Someone tabbing through the links or selecting text needs the real thing in view
  function mayLift() {
    var focus = document.activeElement, selection = window.getSelection();
    var busy = floats.some(function (el) {
      return (el.contains(focus) && focus.matches(":focus-visible")) || (selection.type === "Range" && selection.containsNode(el, true));
    });
    return !busy && document.fonts.status === "loaded";
  }

  // Level water, and the real title section back in view
  function settle() {
    height.fill(0);
    speed.fill(0);
    lifted = false;
    dirty = true;
    frame = 0;
    root.removeAttribute("data-sea-lifted");
  }

  function advance(now) {
    owed = Math.min(owed + now - before, MAX_STEPS * STEP_MS);
    before = now;
    var most = 1;
    for (; owed >= STEP_MS; owed -= STEP_MS) most = step();
    if (dirty) { copyTitle(); lifted = mayLift(); dirty = false; }
    root.toggleAttribute("data-sea-lifted", lifted);
    if (most < CALM || still.matches) settle();
    draw();
    if (frame) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    try {
      advance(now);
    } catch (error) { // whatever goes wrong, never leave the title invisible
      settle();
      canvas.hidden = true;
      throw error;
    }
  }

  function wake() {
    if (frame) return;
    before = performance.now();
    owed = STEP_MS;
    frame = requestAnimationFrame(tick);
  }

  // ---- The pointer ----------------------------------------------------------------
  function place(event) {
    return { x: event.clientX + window.scrollX - box.left, y: event.clientY + window.scrollY - box.top };
  }
  function onWater(spot) {
    return !canvas.hidden && spot.x >= 0 && spot.y >= 0 && spot.x <= box.width && spot.y <= box.height;
  }

  function onMove(event) {
    if (still.matches || event.pointerType === "touch") return; // a moving finger is scrolling the page
    var here = place(event), from = last || here;
    if (!onWater(here)) { last = null; return; }
    var far = Math.hypot(here.x - from.x, here.y - from.y);
    if (far > JUMP_PX) { last = here; return; }
    var stamps = Math.floor(far / STAMP_PX);
    if (last && !stamps) return; // too small a move yet: measure from the same spot
    for (var i = 1; i <= stamps; i++) {
      press(from.x + (here.x - from.x) * i / stamps, from.y + (here.y - from.y) * i / stamps, (here.x - from.x) / far, (here.y - from.y) / far);
    }
    last = here;
    if (stamps) wake();
  }

  // A click or a tap sends a ring. Not a drag, and not the start of a scroll: that moves or is cancelled.
  function onUp(event) {
    var here = place(event);
    if (still.matches || !down || !onWater(here) || Math.hypot(here.x - down.x, here.y - down.y) > STAMP_PX) return;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      for (var i = 0; i < RING; i++) press(here.x + d[0] * PITCH * 2, here.y + d[1] * PITCH * 2, d[0], d[1]);
    });
    wake();
  }

  function markDirty() { dirty = true; }
  function refresh() { dirty = true; layout(); }
  function markDirtyOnControl(event) { if (event.target.closest("a, button")) dirty = true; }

  document.body.appendChild(canvas);
  layout();
  document.fonts.ready.then(layout);
  document.fonts.addEventListener("loadingdone", refresh);
  window.addEventListener("resize", layout);
  if (window.ResizeObserver) {
    var watcher = new ResizeObserver(function () { layout(); });
    [content].concat(all(ZONES)).forEach(function (el) { watcher.observe(el); });
  }
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", function (event) { down = place(event); }, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", function () { down = null; last = null; });
  root.addEventListener("pointerleave", function () { last = null; });
  // Hover, press, focus and selection change how the title section looks: copy it again
  ["pointerover", "pointerout", "pointerdown", "pointerup", "focusin", "focusout"].forEach(function (name) {
    content.addEventListener(name, markDirtyOnControl, { passive: true });
  });
  document.addEventListener("selectionchange", markDirty);
  // The theme switch flips a class on <body>, and the other stylesheet may arrive after that.
  // Quarto also writes the height of the navbar into <body>'s style, which moves the page.
  new MutationObserver(refresh).observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });
  document.querySelectorAll("link.quarto-color-scheme").forEach(function (sheet) { sheet.addEventListener("load", refresh); });
})();
