// An easter egg at the end of every page. The bottom of a page holds: scrolling on only stretches it, and it springs back.
// A harder pull goes through. The page shuts to a line and a dot like an old screen, and the owner's
// details (_includes/end-of-page.html) fly out of the dot. Scrolling up opens the page again.
//
// The pull is a load that every notch, swipe or key adds to and that drops as soon as the visitor lets go.
// A scroll that only just arrived at the bottom cannot go through, however fast it was.
// Only a bar that fills with the pull hints at it (owner, 2026-12-24). The keys that scroll down pull too; Escape or any key up goes back.
// With reduced motion only the bar moves, and the panel simply replaces the page.
(function () {
  "use strict";

  // ---- The pull --------------------------------------------------------------
  var NOTCH = 100;          // load of one notch of a mouse wheel or one key press; a coarser wheel counts no more
  var GO = 1000;            // load that shuts the page: ten notches in a row
  var SOFT = 0.35;          // as far as a scroll that has just arrived can stretch it, share of GO
  var FINGER_PX = 280;      // the same pull with a finger
  var FINGER_SHARE = 0.55;  // or this share of a window too short for that
  var KEYS = { ArrowDown: 1, PageDown: 1, End: 1, " ": 1 };
  var KEY_REST_MS = 600;    // none counts this soon after one that still scrolled: Space also turns the pages of a lecture
  var LIFT = 72;            // CSS px the page rises at most
  var GIVE = 1.6;           // how fast the stretch stiffens
  var PAUSE_MS = 140;       // a longer gap starts a new scroll
  var STEADY_MS = 1000;     // or a scroll that keeps on at full strength for this long
  var HOLD_MS = 340;        // without input for this long, the page springs back
  var HOLD_KEY_MS = 900;
  var LET_GO = 0.09;        // seconds; how fast it does
  var EASE = 0.05;          // seconds; smooths the steps of a wheel
  // ---- Shutting and opening ----------------------------------------------------
  var SHUT = 0.68;          // seconds
  var OPEN = 0.38;
  var SQUASH = 0.58;        // share of SHUT until the page is a line
  var NARROW = 0.9;         // and until the line is a dot
  var WAIT = 0.3;           // seconds the dot holds at most for a logo that is still loading
  var LINE = 6;             // CSS px; the bar in styles/end-of-page.css has this height too
  var DOT = 16;
  var STEP = 4;             // the page shrinks in whole blocks of this size
  var BACK = 4;             // the pixels return this much faster than they came
  var UP_WHEEL = 60;        // CSS px of scrolling up that open the page again
  var UP_FINGER = 48;
  var UP_BAR = 40;
  var UP_KEYS = { ArrowUp: 1, PageUp: 1, Home: 1, Escape: 1 };
  // ---- The flying pixels ---------------------------------------------------------
  var FLIGHT = 0.75;        // seconds
  var SPREAD = 0.3;         // they leave over this long
  var NAME_LATER = 0.22;    // the logo first, then the name
  var SWING = 260;          // CSS px; how far they bend off the straight way
  var FACE = 3 / 56;        // em; one pixel of the face

  var root = document.documentElement, body = document.body;
  var stage = document.getElementById("about-minh");
  var content = document.getElementById("quarto-content");
  if (!stage || !content) return;

  function make(tag, name, text) {
    var el = document.createElement(tag);
    el.className = name;
    if (text) el.textContent = text;
    return el;
  }
  function clamp(v, low, high) { return Math.max(low, Math.min(high, v)); }

  var info = stage.querySelector(".end-info"), logo = stage.querySelector(".end-logo"), name = stage.querySelector(".end-name");
  var flies = [].slice.call(stage.querySelectorAll(".end-fly"));
  var lidTop = make("div", "end-lid is-top"), lidBottom = make("div", "end-lid is-bottom");
  var meter = make("div", "end-meter"), beam = make("div", "end-beam");
  var canvas = make("canvas", "end-bits"), ctx = canvas.getContext("2d");
  var back = make("button", "end-back", "Back to the page");
  back.type = "button";
  canvas.setAttribute("aria-hidden", "true");
  lidBottom.append(meter);
  stage.prepend(lidTop, lidBottom, beam);
  stage.append(canvas, back);
  stage.classList.add("is-set");
  // Quarto puts includes and its own "Back to top" inside the page. Both have to stand on the window:
  // what is fixed inside something that shrinks would jump.
  body.appendChild(stage);
  var toTop = document.getElementById("quarto-back-to-top");
  if (toTop) body.appendChild(toTop);

  // Everything that shrinks with the page. What is fixed to the window counts from the window,
  // and the navbar rises only once the page shuts, not while it stretches.
  var PARTS = [
    { find: "#quarto-content" }, { find: "footer.footer" }, { find: "#title-sea" },
    { find: "#quarto-header", fixed: true, stays: true }, { find: "#quarto-back-to-top", fixed: true }, { find: ".mj-notation-tab", fixed: true }
  ];
  var parts = [];

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var want = false;         // the panel, or the page
  var load = 0, stretch = 0, shut = 0, clock = 0, over = 0;
  var fresh = false, held = false, hold = HOLD_MS, touched = 0;
  var W = 0, H = 0, last = 0, running = false, bits = [], drawing = null, waited = 0, before = null;

  function endOf() { return root.scrollHeight - window.innerHeight; }
  function atEnd() { return window.scrollY >= endOf() - 2; }

  // ---- What the pixels draw ------------------------------------------------------
  // The logo's own pixels from its file, and the letters of the name read off the face
  function readLogo(light) {
    return fetch(light ? "/assets/logo-light.svg" : "/assets/logo-dark.svg").then(function (r) {
      if (!r.ok) throw new Error("no logo");
      return r.text();
    }).then(function (text) {
      var out = [];
      new DOMParser().parseFromString(text, "image/svg+xml").querySelectorAll("path").forEach(function (path) {
        (path.getAttribute("d").match(/M\d+ \d+h\d+/g) || []).forEach(function (run) {
          var n = run.match(/\d+/g).map(Number);
          for (var i = 0; i < n[2]; i++) out.push([n[0] + i, n[1], path.getAttribute("fill")]);
        });
      });
      return out;
    });
  }
  function readName() {
    var c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    c.width = 400; c.height = 90;
    g.font = '56px "Jersey 10"';
    g.fillText(name.textContent, 0, 60);
    var data = g.getImageData(0, 0, 400, 90).data, out = [];
    for (var y = 0; y < 30; y++) for (var x = 0; x < 133; x++) {
      if (data[((y * 3 + 1) * 400 + x * 3 + 1) * 4 + 3] > 120) out.push([x, y - 20]);
    }
    return out;
  }
  // Read once, as the end of the page comes into view. If it fails, the logo and the name just appear.
  function prepare() {
    var light = body.classList.contains("quarto-light");
    if (drawing && drawing.light === light) return;
    drawing = { light: light, logo: [], name: [] };
    var mine = drawing;
    Promise.all([readLogo(light), document.fonts.load('56px "Jersey 10"', name.textContent)]).then(function (got) {
      if (!got[1].length) return;
      mine.name = readName();
      mine.logo = got[0];
    }).catch(function () { /* the plain logo and name are already in the page */ }).then(function () { mine.done = true; });
  }

  function layout() {
    var box = lidTop.getBoundingClientRect(), scale = Math.min(2, window.devicePixelRatio || 1);
    W = box.width; H = window.innerHeight;
    canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    stage.classList.toggle("is-tall", info.scrollHeight > H + 1);
    parts = PARTS.map(function (part) {
      var el = document.querySelector(part.find);
      return el && { el: el, fixed: part.fixed, stays: part.stays, top: part.fixed ? parseFloat(getComputedStyle(el).top) || 0 : el.offsetTop };
    }).filter(Boolean);
  }

  // Where every pixel starts and lands, and how far the rest is from the dot
  function aim() {
    var style = getComputedStyle(body), token = function (n) { return style.getPropertyValue(n).trim(); };
    var from = ["--mj-accent", "--level-easy", "--level-medium", "--mj-muted", "--brand-spark", "--brand-shade"].map(token), ink = token("--mj-ink");
    stage.classList.add("is-measured");
    var l = logo.getBoundingClientRect(), n = name.getBoundingClientRect(), size = parseFloat(getComputedStyle(name).fontSize);
    flies.forEach(function (fly, i) {
      var r = fly.getBoundingClientRect();
      fly.style.setProperty("--turn", i);
      fly.style.setProperty("--from", Math.round(W / 2 - r.left - r.width / 2) + "px, " + Math.round(H / 2 - r.top - r.height / 2) + "px");
    });
    stage.classList.remove("is-measured");
    ctx.font = size + 'px "Jersey 10"';
    var m = ctx.measureText(name.textContent), rise = m.fontBoundingBoxAscent, unit = l.width / 19, dot = size * FACE;
    var base = n.top + (n.height - rise - m.fontBoundingBoxDescent) / 2 + rise;
    bits = drawing.logo.map(function (p) { return { x: l.left + p[0] * unit, y: l.top + p[1] * unit, size: unit, ink: p[2], wait: 0 }; })
      .concat(drawing.name.map(function (p) { return { x: n.left + p[0] * dot, y: base + p[1] * dot, size: dot, ink: ink, wait: NAME_LATER }; }));
    bits.forEach(function (b, i) {
      b.wait += Math.random() * SPREAD;
      b.swing = (Math.random() - 0.5) * SWING;
      b.first = from[i % from.length];
    });
    over = bits.length ? NAME_LATER + SPREAD + FLIGHT : 0.01;
  }

  // ---- Drawing -------------------------------------------------------------------
  function drawBits() {
    ctx.clearRect(0, 0, W, H);
    stage.classList.toggle("is-landed", want && clock >= over);
    if (clock <= 0 || clock >= over) return;
    bits.forEach(function (b) {
      var t = clamp((clock - b.wait) / FLIGHT, 0, 1);
      if (!t) return;
      var e = 1 - Math.pow(1 - t, 4), dx = b.x - W / 2, dy = b.y - H / 2, far = Math.hypot(dx, dy) || 1, side = Math.sin(Math.PI * e) * b.swing;
      var x = W / 2 + dx * e - dy / far * side, y = H / 2 + dy * e + dx / far * side;
      if (e < 0.97) { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; }
      ctx.fillStyle = t > 0.62 ? b.ink : b.first;
      ctx.fillRect(x, y, b.size, b.size);
    });
  }

  function drawPage() {
    var scrolled = window.scrollY; // read before anything is written
    var tall = shut < SQUASH ? 1 - Math.pow(shut / SQUASH, 3) : 0;
    var wide = clamp((NARROW - shut) / (NARROW - SQUASH), 0, 1);
    var sheet = tall ? Math.max(LINE, Math.round(H * tall / STEP) * STEP) : 0;
    var give = (1 - Math.exp(-GIVE * stretch)) / (1 - Math.exp(-GIVE));
    var lift = calm.matches ? 0 : Math.round(LIFT * give * tall), lid = (H - sheet) / 2;
    lidTop.style.height = shut === 1 ? "51%" : Math.max(0, lid - lift) + "px";
    lidBottom.style.height = shut === 1 ? "51%" : Math.max(lid + lift, stretch > 0 ? LINE : 0) + "px";
    meter.style.transform = "scaleX(" + clamp(stretch, 0, 1) + ")";
    meter.style.opacity = clamp(1 - shut * 8, 0, 1);

    // Not `transform`: some of these place themselves with that
    // Once shut, the page stands at full size again behind the lids: hiding a long one takes too long,
    // and the calendar on Home would take a squashed one for being in view and keep drawing.
    var small = shut > 0 && shut < 1, moved = lift || small;
    parts.forEach(function (part) {
      var style = part.el.style;
      style.willChange = moved ? "translate, scale" : "";
      style.translate = moved ? "0 " + -lift * (part.stays ? clamp(shut * 8, 0, 1) : 1) + "px" : "";
      style.scale = small ? "1 " + (sheet || LINE) / H : "";
      style.transformOrigin = small ? "50% " + ((part.fixed ? 0 : scrolled) + H / 2 - part.top) + "px" : "";
    });

    var w = wide ? Math.max(DOT, Math.round(W * wide / 8) * 8) : DOT, h = sheet || (wide ? LINE : DOT);
    beam.style.width = w + "px";
    beam.style.height = h + "px";
    beam.style.margin = -h / 2 - lift + "px 0 0 " + -w / 2 + "px";
    beam.style.opacity = shut && clock < Math.min(0.2, over) ? clamp((0.35 - tall) / 0.35, 0, 1) : 0;
  }

  function draw() {
    stage.classList.toggle("is-live", shut > 0 || stretch > 0);
    root.classList.toggle("end-live", shut > 0 || stretch > 0);
    root.classList.toggle("end-shut", want);
    stage.classList.toggle("is-shut", want);
    stage.classList.toggle("is-open", want || clock > 0);
    stage.classList.toggle("is-out", want && clock > 0);
    drawPage();
    drawBits();
  }

  function frame(now) {
    var dt = clamp((now - last) / 1000, 0, 0.05); // the first frame can carry a time from just before it was asked for
    last = now;
    if (!want && !held && now - touched > hold) load = load < 2 ? 0 : load * Math.exp(-dt / LET_GO);
    stretch += (load / GO - stretch) * (1 - Math.exp(-dt / EASE));
    if (!load && stretch < 0.004) stretch = 0;
    if (want) {
      shut = Math.min(1, shut + dt / SHUT);
      if (shut === 1) {
        load = stretch = 0;
        if (!clock && !drawing.done && waited < WAIT) waited += dt;
        else {
          if (!clock && !bits.length) aim(); // the logo came while the page was shutting
          clock = Math.min(over, clock + dt);
        }
      }
    } else {
      clock = Math.max(0, clock - dt * BACK);
      if (!clock) shut = Math.max(0, shut - dt / OPEN);
    }
    draw();
    if (want ? clock < over : shut || clock || load || stretch) requestAnimationFrame(frame);
    else { running = false; if (!want) release(); }
  }
  function run() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // ---- Between the page and the panel ----------------------------------------------
  function setAside(aside) {
    [].forEach.call(body.children, function (el) { if (el !== stage) el.inert = aside; });
  }
  function release() {
    window.removeEventListener("wheel", wheelUp, { passive: false });
    window.removeEventListener("scroll", barUp);
  }
  function go(next) {
    if (want === next) return;
    want = next;
    held = false;
    finger = null;
    risen = waited = 0;
    if (want) {
      prepare();
      before = document.activeElement;
      window.scrollTo({ top: endOf(), behavior: "instant" });
      layout();
      aim();
      stage.scrollTop = 0;
      window.addEventListener("wheel", wheelUp, { passive: false });
      window.addEventListener("scroll", barUp, { passive: true });
      setAside(true);
      stage.classList.add("is-live", "is-open"); // hidden things cannot take the focus
      name.focus({ preventScroll: true });
    } else {
      load = 0;
      setAside(false);
      if (before && before !== body && content.parentNode.contains(before)) before.focus({ preventScroll: true });
      else if (stage.contains(document.activeElement)) document.activeElement.blur();
    }
    if (calm.matches) { shut = want ? 1 : 0; clock = want ? over : 0; load = stretch = 0; }
    run();
  }

  function pull(amount, holdFor) {
    if (!load && !stretch) { prepare(); layout(); }
    load = clamp(load + amount, 0, fresh ? GO : GO * SOFT);
    touched = performance.now();
    hold = holdFor;
    if (load >= GO) go(true);
    else run();
  }

  // ---- Wheel and trackpad ------------------------------------------------------------
  // Something else has the scroll: a drawer, the search, a menu, or a box that can still scroll itself
  function taken(target) {
    if (body.matches(".mj-editing, .mj-notation-open, .aa-Detached") || document.querySelector("#quarto-sidebar-glass.show")) return true;
    for (var el = target; el && el.nodeType === 1 && el !== body; el = el.parentNode) {
      if (el.scrollHeight > el.clientHeight + 1 && el.scrollTop + el.clientHeight < el.scrollHeight - 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
    }
    return false;
  }
  function travel(e) { return e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1); }

  var wheelAt = 0, arrivedAt = 0;
  window.addEventListener("wheel", function (e) {
    if (want || shut || e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var now = e.timeStamp, there = atEnd(), dy = travel(e);
    if (now - wheelAt > PAUSE_MS) fresh = there;
    wheelAt = now;
    if (!there) { fresh = false; arrivedAt = 0; return; }
    arrivedAt = arrivedAt || now;
    if (!fresh && now - arrivedAt > STEADY_MS && dy >= 100) fresh = true;
    if (Math.abs(dy) < 4 || (dy < 0 && !load) || taken(e.target)) return;
    pull(Math.min(dy, NOTCH), HOLD_MS);
  }, { passive: true });

  var risen = 0;
  function wheelUp(e) {
    if (e.ctrlKey) return;
    var dy = travel(e);
    if (want && clock >= over && stage.classList.contains("is-tall") && (dy > 0 || stage.scrollTop > 0)) return;
    e.preventDefault();
    risen = dy < 0 ? risen - dy : 0;
    if (want && risen >= UP_WHEEL) go(false);
  }
  function barUp() { if (want && window.scrollY < endOf() - UP_BAR) go(false); }

  // ---- Fingers -------------------------------------------------------------------------
  var finger = null;
  window.addEventListener("touchstart", function (e) {
    var zoomed = window.visualViewport && window.visualViewport.scale > 1.01, there = atEnd(), y = e.touches[0].clientY;
    finger = e.touches.length > 1 || zoomed || (!want && taken(e.target)) ? null : { from: want || there ? y : null, fresh: there };
    root.classList.toggle("at-end", there && window.scrollY > 0);
  }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (!finger || e.touches.length > 1) return;
    var y = e.touches[0].clientY;
    if (want) {
      if (stage.scrollTop > 0) finger.from = y;
      else if (y - finger.from > UP_FINGER) go(false);
      return;
    }
    if (shut || !atEnd()) { finger.from = null; held = false; return; }
    if (finger.from === null) { finger.from = y; finger.fresh = false; }
    var way = Math.max(0, finger.from - y);
    if (!way && !load) return;
    held = true;
    fresh = finger.fresh;
    pull(way / Math.min(FINGER_PX, window.innerHeight * FINGER_SHARE) * GO - load, 0);
  }, { passive: true });
  ["touchend", "touchcancel"].forEach(function (kind) {
    window.addEventListener(kind, function () { finger = null; held = false; }, { passive: true });
  });

  // ---- Keys ------------------------------------------------------------------------------
  var scrolledAt = -KEY_REST_MS;
  window.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (want) {
      var up = UP_KEYS[e.key] || (e.key === " " && e.shiftKey && e.target !== back);
      if (!up || (stage.scrollTop > 0 && e.key !== "Escape")) return;
      e.preventDefault();
      go(false);
      return;
    }
    if (!KEYS[e.key] || shut || e.shiftKey) return;
    if (!atEnd()) { scrolledAt = e.timeStamp; return; }
    if (e.timeStamp - scrolledAt < KEY_REST_MS || taken(e.target)) return;
    if (e.target.closest && e.target.closest("input, select, textarea, [contenteditable], [role=button], [role=menu]")) return;
    if (e.key === " " && e.target.closest && e.target.closest("a, button, summary")) return;
    fresh = !e.repeat || fresh;
    pull(e.repeat ? NOTCH / 6 : NOTCH, HOLD_KEY_MS);
  });

  var foot = document.querySelector("footer.footer");
  if (foot && "IntersectionObserver" in window) new IntersectionObserver(function (seen) { if (seen[0].isIntersecting) prepare(); }).observe(foot);
  back.addEventListener("click", function () { go(false); });
  window.addEventListener("resize", function () {
    if (!want && !shut) return;
    window.scrollTo({ top: endOf(), behavior: "instant" });
    layout();
    aim();
    clock = Math.min(clock, over);
    if (want && shut === 1) clock = over;
    draw();
  });
})();
