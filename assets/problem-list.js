// The list of solved problems, wherever it stands: sorts it by any column, counts what shows, and greys out
// the choices that would leave it empty. On Home it also opens a day of the calendar in the list, and writes
// the day under the cursor below the calendar (owner, 2026-12-24). Filtering itself is CSS, in
// _templates/problem-set.ejs, and works without this script.
(function () {
  "use strict";

  var LEVELS = ["easy", "medium", "hard"];

  var list = document.querySelector(".problem-set");
  if (!list) return;

  function all(root, selector) { return Array.prototype.slice.call(root.querySelectorAll(selector)); }

  var table = list.querySelector("table"), body = table.querySelector("tbody"), count = list.querySelector(".problem-count");
  var radios = all(list, "input[type=radio]");
  var dayGroup = list.querySelector(".problem-day");
  var day = "", dayChanged = function () {}; // the one day to list, as 2026-12-23, or none

  // The page lists the newest first: `place` keeps that order between problems a column cannot tell apart
  var problems = all(body, "tr").map(function (row, place) {
    return { row: row, place: place, day: row.querySelector("time").getAttribute("datetime") };
  });

  function isAll(radio) { return /-all$/.test(radio.id); }

  // Whether a problem fits the day and the choices made, leaving out the choice in one group
  function fits(problem, skipped) {
    return (!day || problem.day === day) && radios.every(function (radio) {
      return !radio.checked || radio.name === skipped || isAll(radio) || problem.row.classList.contains(radio.id);
    });
  }

  function wouldBeEmpty(radio) {
    return !problems.some(function (problem) { return problem.row.classList.contains(radio.id) && fits(problem, radio.name); });
  }

  function refresh() {
    problems.forEach(function (problem) { problem.row.hidden = Boolean(day) && problem.day !== day; });
    radios.forEach(function (radio) { radio.disabled = !isAll(radio) && !radio.checked && wouldBeEmpty(radio); });
    list.classList.toggle("has-day", Boolean(day));
    var shown = problems.filter(function (problem) { return fits(problem); }).length;
    count.textContent = "Showing " + shown + " of " + problems.length;
  }

  // Opening a day starts from every problem of that day, so the list always holds what the calendar counted
  function openDay(next, label) {
    day = next;
    if (day) radios.filter(isAll).forEach(function (radio) { radio.checked = true; });
    if (dayGroup) {
      dayGroup.hidden = !day;
      dayGroup.querySelector(".problem-day-name").textContent = label || "";
    }
    dayChanged();
    refresh();
  }

  // ---- Sorting ------------------------------------------------------------
  function keyOf(kind, problem, column) {
    var text = problem.row.cells[column].textContent.trim();
    if (kind === "solved") return -problem.place;
    if (kind === "level") return LEVELS.indexOf(text);
    return kind === "number" && text ? Number(text) : text;
  }

  function order(a, b) { return typeof a === "number" ? a - b : a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }); }

  function sortBy(head, down) {
    var keyed = problems.map(function (problem) { return { problem: problem, key: keyOf(head.dataset.sort, problem, head.cellIndex) }; });
    keyed.sort(function (a, b) {
      return (a.key === "") - (b.key === "") // a blank goes last both ways
        || (a.key === "" ? 0 : order(a.key, b.key) * (down ? -1 : 1))
        || a.problem.place - b.problem.place;
    });
    keyed.forEach(function (item) { body.appendChild(item.problem.row); });
    all(table, "th").forEach(function (other) { other.removeAttribute("aria-sort"); });
    head.setAttribute("aria-sort", down ? "descending" : "ascending");
  }

  function addSorting() {
    table.setAttribute("aria-label", "Solved problems");
    all(table, "th[data-sort]").forEach(function (head) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sort";
      button.textContent = head.textContent;
      head.textContent = "";
      head.appendChild(button);
      button.addEventListener("click", function () {
        var now = head.getAttribute("aria-sort"), newestFirst = head.dataset.sort === "solved";
        sortBy(head, now ? now === "ascending" : newestFirst);
      });
    });
    table.querySelector("th[data-sort=solved]").setAttribute("aria-sort", "descending");
  }

  // ---- The calendar -------------------------------------------------------
  // Every solved day in view is a button. The calendar is one stop for the Tab key, and arrows go from day to day
  function addCalendar(field) {
    var note = document.querySelector(".activity-note"), frame = field.querySelector(".activity-chosen");
    var suns = all(field, "[data-day]"), pointed = null;

    // The line under the calendar answers at once, so the browser's own slow tooltips go
    all(field, "g > title").forEach(function (title) {
      title.parentNode.setAttribute("data-note", title.textContent);
      title.parentNode.removeChild(title);
    });
    function noteOf(cell) { return cell.getAttribute("data-note"); }
    function open() { return suns.find(function (sun) { return sun.getAttribute("data-day") === day; }); }

    function write() {
      var chosen = open(), cell = pointed || chosen;
      note.textContent = !cell ? "" : noteOf(cell) + (cell === chosen ? ", listed below" : "");
    }

    function inView() {
      var left = field.parentNode.getBoundingClientRect().left;
      return suns.filter(function (sun) { return sun.getBoundingClientRect().left >= left - 1; });
    }
    function tabTo(sun) { suns.forEach(function (other) { other.setAttribute("tabindex", other === sun ? "0" : "-1"); }); }
    function tabToLast() { tabTo(inView().pop()); }

    function press(sun) {
      var next = sun === open() ? "" : sun.getAttribute("data-day");
      openDay(next, noteOf(sun).split(":")[0]);
    }

    function move(sun, key) {
      var shown = inView(), at = shown.indexOf(sun), last = shown.length - 1;
      var to = { ArrowLeft: at - 1, ArrowUp: at - 1, ArrowRight: at + 1, ArrowDown: at + 1, Home: 0, End: last }[key];
      if (to === undefined) return false;
      var next = shown[Math.max(0, Math.min(last, to))];
      tabTo(next);
      next.focus({ preventScroll: true });
      return true;
    }

    dayChanged = function () {
      var chosen = open();
      suns.forEach(function (sun) { sun.setAttribute("aria-pressed", String(sun === chosen)); });
      frame.classList.toggle("is-on", Boolean(chosen));
      if (chosen) {
        var cell = chosen.querySelector("rect");
        frame.setAttribute("transform", "translate(" + cell.getAttribute("x") + " " + cell.getAttribute("y") + ")");
      }
      write();
    };

    field.setAttribute("role", "group");
    if (suns.length > 1) field.setAttribute("aria-label", field.getAttribute("aria-label") + " Arrow keys go from day to day.");
    suns.forEach(function (sun) {
      sun.setAttribute("role", "button");
      sun.setAttribute("aria-label", noteOf(sun));
      sun.addEventListener("click", function () { tabTo(sun); press(sun); });
      sun.addEventListener("keydown", function (event) {
        var pressed = event.key === "Enter" || event.key === " ";
        if (pressed) press(sun);
        if (pressed || move(sun, event.key)) event.preventDefault();
      });
      sun.addEventListener("focus", function () { pointed = sun; write(); });
      sun.addEventListener("blur", function () { pointed = null; write(); });
    });
    field.addEventListener("pointerover", function (event) {
      pointed = event.target.closest("[data-note]") || pointed;
      write();
    });
    field.addEventListener("pointerleave", function (event) {
      if (event.pointerType === "touch") return; // a tapped day stays written until the next tap
      pointed = null;
      write();
    });
    tabToLast();
    window.addEventListener("resize", tabToLast);
    dayChanged();
    dayGroup.querySelector("button").addEventListener("click", function () {
      var chosen = open();
      openDay("");
      if (chosen) chosen.focus({ preventScroll: true });
    });
  }

  list.addEventListener("change", refresh);
  list.addEventListener("submit", function (event) { event.preventDefault(); }); // Enter on a filter
  list.addEventListener("reset", function (event) {
    setTimeout(function () { // the choices go back after this event
      openDay("");
      if (document.activeElement === event.target.querySelector(".problem-reset")) radios[0].focus({ preventScroll: true });
    });
  });

  var field = document.querySelector(".activity svg");
  if (problems.length > 1) addSorting();
  if (field && dayGroup) addCalendar(field);
  refresh();
})();
