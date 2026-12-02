/* ==================================================================
   Academic Performance Expert System  (rule-based, no machine learning)

   Main functions:
     1) checkPerformance()  - reads the form, applies the rules, builds
                              the recommendations, shows and saves the result
     2) checkHistory()      - shows / searches all previous predictions
   ================================================================== */

const STORAGE_KEY = "academicPredictionHistory";
const FACTOR_COUNT = 12;                 // number of factors judged by the rules

// ------------------------------------------------------------------
// PART 1: RULES - each one turns an input into a level 1 (weak) to 4 (strong)
// ------------------------------------------------------------------
function rateAttendance(v) {
  if (v >= 90) return [4, "Excellent attendance (90% or more)"];
  else if (v >= 75) return [3, "Good attendance (75% to 89%)"];
  else if (v >= 60) return [2, "Average attendance (60% to 74%)"];
  else return [1, "Poor attendance (below 60%)"];
}
function rateStudyHours(v) {
  if (v >= 4) return [4, "Very strong study routine (4+ hours daily)"];
  else if (v >= 2.5) return [3, "Good study routine (2.5 to 4 hours daily)"];
  else if (v >= 1) return [2, "Moderate study routine (1 to 2.5 hours daily)"];
  else return [1, "Very little daily study (under 1 hour)"];
}
function rateFocus(v) {
  if (v >= 80) return [4, "Highly focused study sessions (80% or more)"];
  else if (v >= 60) return [3, "Mostly focused study sessions (60% to 79%)"];
  else if (v >= 40) return [2, "Often distracted while studying (40% to 59%)"];
  else return [1, "Rarely focused while studying (under 40%)"];
}
function rateQuiz(v) {
  if (v >= 85) return [4, "Excellent quiz marks (85% or more)"];
  else if (v >= 70) return [3, "Good quiz marks (70% to 84%)"];
  else if (v >= 50) return [2, "Average quiz marks (50% to 69%)"];
  else return [1, "Weak quiz marks (below 50%)"];
}
function rateAssignments(v) {
  if (v >= 90) return [4, "Almost all assignments completed (90% or more)"];
  else if (v >= 75) return [3, "Most assignments completed (75% to 89%)"];
  else if (v >= 50) return [2, "Many assignments missing (50% to 74%)"];
  else return [1, "Most assignments missing (below 50%)"];
}
function rateMarks(v) {
  if (v >= 85) return [4, "Excellent previous marks (85% or more)"];
  else if (v >= 70) return [3, "Good previous marks (70% to 84%)"];
  else if (v >= 50) return [2, "Average previous marks (50% to 69%)"];
  else return [1, "Weak previous marks (below 50%)"];
}
function rateParticipation(v) {
  if (v === "High") return [4, "High class participation"];
  else if (v === "Medium") return [3, "Medium class participation"];
  else return [1, "Low class participation"];
}
function rateSleep(v) {
  if (v >= 7 && v <= 9) return [4, "Healthy sleep (7 to 9 hours)"];
  else if ((v >= 6 && v < 7) || (v > 9 && v <= 10)) return [3, "Acceptable sleep (6 to 7 or 9 to 10 hours)"];
  else if (v >= 5 && v < 6) return [2, "Short sleep (5 to 6 hours)"];
  else return [1, "Unhealthy sleep (under 5 or over 10 hours)"];
}
function ratePhone(v) {
  if (v <= 1) return [4, "Very low phone / social media use (1 hour or less)"];
  else if (v <= 2.5) return [3, "Moderate phone / social media use (up to 2.5 hours)"];
  else if (v <= 4) return [2, "High phone / social media use (2.5 to 4 hours)"];
  else return [1, "Very high phone / social media use (over 4 hours)"];
}
function ratePunctuality(v) {
  if (v === "Always") return [4, "Always submits work on time"];
  else if (v === "Usually") return [3, "Usually submits work on time"];
  else if (v === "Sometimes") return [2, "Sometimes submits work late"];
  else return [1, "Rarely submits work on time"];
}
function rateDoubts(v) {
  if (v === "Often") return [4, "Often asks teachers about doubts"];
  else if (v === "Sometimes") return [3, "Sometimes asks teachers about doubts"];
  else if (v === "Rarely") return [2, "Rarely asks teachers about doubts"];
  else return [1, "Never asks teachers about doubts"];
}
function rateRevision(v) {
  if (v === "Daily") return [4, "Revises every day"];
  else if (v === "Weekly") return [3, "Revises weekly"];
  else if (v === "Before exams only") return [2, "Revises only before exams"];
  else return [1, "Never revises"];
}

// ------------------------------------------------------------------
// PART 2: PREDICTION - combines all rule results into one decision
// d = the student's data (an object with every form value)
// ------------------------------------------------------------------
function predictPerformance(d) {
  // Step 1: apply every rule set -> [key, label, text shown, [level, reason]]
  const checks = [
    ["attendance", "Attendance", d.attendance + "%", rateAttendance(d.attendance)],
    ["marks", "Previous exam marks", d.marks + "%", rateMarks(d.marks)],
    ["quiz", "Quiz marks", d.quiz + "%", rateQuiz(d.quiz)],
    ["assignments", "Assignment completion", d.assignments + "%", rateAssignments(d.assignments)],
    ["punctuality", "On-time submission", d.punctuality, ratePunctuality(d.punctuality)],
    ["participation", "Class participation", d.participation, rateParticipation(d.participation)],
    ["studyHours", "Study hours per day", d.hours + " h", rateStudyHours(d.hours)],
    ["focus", "Attentive study time", d.focus + "%", rateFocus(d.focus)],
    ["revision", "Revision habit", d.revision, rateRevision(d.revision)],
    ["doubts", "Asking doubts", d.doubts, rateDoubts(d.doubts)],
    ["sleep", "Sleep per night", d.sleep + " h", rateSleep(d.sleep)],
    ["phone", "Phone / social media", d.phone + " h", ratePhone(d.phone)],
  ];
  const factors = checks.map(c => ({ key: c[0], label: c[1], shown: c[2], level: c[3][0], reason: c[3][1] }));

  // Step 2: total score (12 to 48) converted to a percentage (0 to 100)
  const total = factors.reduce((sum, f) => sum + f.level, 0);
  const percent = Math.round((total - FACTOR_COUNT) / (FACTOR_COUNT * 3) * 100);

  // Step 3: main IF-ELSE rules on the percentage
  let result;
  if (percent >= 80) result = "Excellent Performance";
  else if (percent >= 60) result = "Good Performance";
  else if (percent >= 40) result = "Average Performance";
  else result = "Poor Performance";

  // Step 4: special expert rules that can override the score
  const notes = [];
  const lowest = Math.min(...factors.map(f => f.level));

  // Rule A: very low attendance AND very weak marks is always Poor
  if (d.attendance < 50 && d.marks < 50) {
    result = "Poor Performance";
    notes.push("Special rule: attendance below 50% together with marks below 50% always gives Poor Performance.");
  }
  // Rule B: weak quizzes AND missing assignments cannot be better than Average
  if (d.quiz < 40 && d.assignments < 50 && (result === "Excellent Performance" || result === "Good Performance")) {
    result = "Average Performance";
    notes.push("Special rule: quiz marks below 40% together with assignments below 50% limits the result to Average.");
  }
  // Rule C: Excellent needs no factor at the weakest level
  if (result === "Excellent Performance" && lowest === 1) {
    result = "Good Performance";
    notes.push("Special rule: Excellent is not given while any single factor is at the weakest level.");
  }
  // Rule D: advice-only observation (does not change the result)
  if (d.hours >= 4 && d.focus < 40) {
    notes.push("Observation: long study hours but very low focus - the quality of study time matters more than its length.");
  }
  return { result, total, percent, factors, notes };
}

// ------------------------------------------------------------------
// PART 3: RECOMMENDATIONS - advice for every weak area, most urgent first
// ------------------------------------------------------------------
function getRecommendations(factors, result) {
  const lv = {};                                  // level of each factor by key
  factors.forEach(f => { lv[f.key] = f.level; });
  const tips = [];

  // level 1 = High priority, level 2 = Medium priority
  function add(key, area, text) {
    if (lv[key] <= 2) tips.push({ area: area, priority: lv[key] === 1 ? "High" : "Medium", text: text });
  }
  add("attendance", "Attendance", "Attend classes regularly and aim for at least 75%. Missed lectures create gaps that are hard to fill later.");
  add("marks", "Exam results", "Revise topics where marks were lost and practise past papers under timed conditions.");
  add("quiz", "Quizzes", "Review each lecture the same day and test yourself with short practice quizzes before the next class.");
  add("assignments", "Assignments", "Make a weekly assignment plan and start early. Finish at least 75% of all assignments.");
  add("punctuality", "Deadlines", "Note every deadline in a planner and set a personal due date two days earlier.");
  add("participation", "Participation", "Ask or answer at least one question in every lecture and join group discussions.");
  add("studyHours", "Study time", "Add 30 minutes to your daily study time each week until you reach 2.5 to 3 hours.");
  add("focus", "Focus", "Study in 25-minute focused blocks with 5-minute breaks, in a quiet place with the phone away.");
  add("revision", "Revision", "Spend 20 minutes every day revising the day's notes instead of cramming before exams.");
  add("doubts", "Doubts", "Write your doubts during study and ask the teacher at the start of the next class or in office hours.");
  add("sleep", "Sleep", "Keep a fixed sleep time and aim for 7 to 9 hours. Tired students learn and remember less.");
  add("phone", "Phone use", "Limit social media to 2 hours a day, turn off notifications and keep the phone out of reach while studying.");

  // High priority first, then Medium
  tips.sort((a, b) => (a.priority === b.priority ? 0 : a.priority === "High" ? -1 : 1));

  // Extra message that depends on the final result
  if (result === "Excellent Performance") {
    tips.push({ area: "Keep it up", priority: "Info", text: "Excellent work. Keep your routine and consider helping classmates, which also strengthens your own knowledge." });
  } else if (result === "Poor Performance") {
    tips.push({ area: "Get support", priority: "High", text: "Meet your academic advisor or a teacher soon to build a clear improvement plan. Start with the High priority items above." });
  } else if (tips.length === 0) {
    tips.push({ area: "Keep it up", priority: "Info", text: "No weak areas found. Keep your current habits and keep challenging yourself." });
  }
  return tips;
}

// ------------------------------------------------------------------
// PART 4: HISTORY STORAGE (localStorage, stays in this browser)
// ------------------------------------------------------------------
function loadHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch (e) { return []; }
}
function saveHistory(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
  catch (e) { return false; }
}

// ------------------------------------------------------------------
// PART 5: USER INTERFACE
// ------------------------------------------------------------------
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const LOOK = {                      // colour variable, grade letter and CSS class per result
    "Excellent Performance": ["--excellent", "A", "excellent"],
    "Good Performance": ["--good", "B", "good"],
    "Average Performance": ["--average", "C", "average"],
    "Poor Performance": ["--poor", "D", "poor"],
  };

  // Small helper: create an element with a class and text (text is never parsed as HTML)
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function fmtDate(iso) { return new Date(iso).toLocaleString(); }

  // ---------- Report (used for a new result AND for viewing history) ----------
  function renderReport(rec, box, previous) {
    box.replaceChildren();
    const [colorVar, letter] = LOOK[rec.result];
    box.style.setProperty("--level", `var(${colorVar})`);

    // Headline
    const v = el("div", "verdict");
    v.appendChild(el("div", "grade", letter));
    const t = el("div");
    t.appendChild(el("h2", "", rec.result));
    const who = rec.student.name + (rec.student.roll ? " (" + rec.student.roll + ")" : "") +
                (rec.student.cls ? " - " + rec.student.cls : "");
    t.appendChild(el("p", "", who));
    t.appendChild(el("p", "", `Score: ${rec.percent}%  (${rec.total} of ${FACTOR_COUNT * 4} points)  -  ${fmtDate(rec.date)}`));
    v.appendChild(t);
    box.appendChild(v);

    // Score meter with band markers at 40%, 60%, 80%
    const meter = el("div", "meter");
    const fill = el("b"); fill.style.width = rec.percent + "%";
    meter.appendChild(fill);
    [40, 60, 80].forEach(p => { const m = el("i"); m.style.left = p + "%"; meter.appendChild(m); });
    box.appendChild(meter);
    box.appendChild(el("p", "meter-note", "Score bands: below 40% Poor, 40-59% Average, 60-79% Good, 80% and above Excellent"));

    // Comparison with this student's previous prediction
    if (previous) {
      const diff = rec.percent - previous.percent;
      const word = diff > 0 ? `improved by ${diff} points` : diff < 0 ? `dropped by ${-diff} points` : "stayed the same";
      box.appendChild(el("div", "compare",
        `Compared with the last evaluation (${fmtDate(previous.date)}: ${previous.result}, ${previous.percent}%), the score has ${word}.`));
    }

    // Explanation: every factor with the rule that fired
    box.appendChild(el("h3", "", "Why this result?"));
    box.appendChild(el("p", "muted", `Each of the ${FACTOR_COUNT} factors is rated from 1 (weak) to 4 (strong). The ratings are added up and the total score decides the result.`));
    rec.factors.forEach(f => {
      const row = el("div", "factor");
      const name = el("div");
      name.appendChild(el("div", "name", f.label));
      name.appendChild(el("div", "why", f.shown));
      const mid = el("div");
      mid.appendChild(el("div", "why", f.reason));
      const bar = el("div", "bar l" + f.level);
      const span = el("span"); span.style.width = (f.level * 25) + "%";
      bar.appendChild(span);
      mid.appendChild(bar);
      row.appendChild(name); row.appendChild(mid);
      row.appendChild(el("div", "why", "Level " + f.level + " / 4"));
      box.appendChild(row);
    });
    if (rec.notes.length) {
      const ul = el("ul"); ul.style.marginTop = "12px";
      rec.notes.forEach(n => ul.appendChild(el("li", "", n)));
      box.appendChild(ul);
    }

    // Strengths
    const strong = rec.factors.filter(f => f.level === 4).map(f => f.label);
    if (strong.length) {
      box.appendChild(el("h3", "", "Strengths"));
      box.appendChild(el("p", "", strong.join(", ") + "."));
    }

    // Recommendations
    box.appendChild(el("h3", "", "Recommendations"));
    rec.tips.forEach(tip => {
      const d = el("div", "tip " + tip.priority.toLowerCase());
      d.appendChild(el("strong", "", `${tip.area} (${tip.priority} priority)`));
      d.appendChild(el("span", "", tip.text));
      box.appendChild(d);
    });

    // Buttons
    const acts = el("div", "report-actions");
    const print = el("button", "secondary", "Print report");
    print.type = "button";
    print.addEventListener("click", () => window.print());
    acts.appendChild(print);
    box.appendChild(acts);
    box.hidden = false;
  }

  // ==================================================================
  // FUNCTION 1: checkPerformance()
  // Reads the form -> applies the rules -> builds recommendations ->
  // shows the report -> saves it to the history
  // ==================================================================
  function checkPerformance() {
    // 1. Read the student's data from the form
    const data = {
      attendance: Number($("attendance").value), marks: Number($("marks").value),
      quiz: Number($("quiz").value), assignments: Number($("assignments").value),
      punctuality: $("punctuality").value, participation: $("participation").value,
      hours: Number($("hours").value), focus: Number($("focus").value),
      revision: $("revision").value, doubts: $("doubts").value,
      sleep: Number($("sleep").value), phone: Number($("phone").value),
    };

    // 2. Evaluate with the rules, then build the recommendations
    const p = predictPerformance(data);
    const tips = getRecommendations(p.factors, p.result);

    // 3. Build the record
    const record = {
      id: Date.now(), date: new Date().toISOString(),
      student: { name: $("name").value.trim(), roll: $("roll").value.trim(), cls: $("cls").value.trim() },
      result: p.result, total: p.total, percent: p.percent,
      factors: p.factors, notes: p.notes, tips: tips,
    };

    // 4. Find this student's last prediction (for the comparison), then save
    const history = loadHistory();
    const sameStudent = r => r.student.name.toLowerCase() === record.student.name.toLowerCase() &&
                             r.student.roll.toLowerCase() === record.student.roll.toLowerCase();
    const previous = history.filter(sameStudent).pop();
    history.push(record);
    const saved = saveHistory(history);

    // 5. Show the result
    renderReport(record, $("result"), previous);
    if (!saved) $("result").appendChild(el("p", "muted small", "Note: this result could not be saved to the history because the browser blocked storage."));
    $("result").scrollIntoView({ behavior: "smooth" });
  }

  // ==================================================================
  // FUNCTION 2: checkHistory()
  // Shows the statistics and the table of all previous predictions,
  // filtered by the search box and the result filter
  // ==================================================================
  function checkHistory() {
    const all = loadHistory();
    const text = $("search").value.trim().toLowerCase();
    const wanted = $("filter").value;
    const shown = all.filter(r =>
      (!text || r.student.name.toLowerCase().includes(text) || r.student.roll.toLowerCase().includes(text)) &&
      (!wanted || r.result === wanted));

    // Statistics
    const stats = $("stats"); stats.replaceChildren();
    const avg = all.length ? Math.round(all.reduce((s, r) => s + r.percent, 0) / all.length) : 0;
    const cards = [["Total predictions", all.length], ["Average score", avg + "%"]];
    Object.keys(LOOK).forEach(k => cards.push([k.replace(" Performance", ""), all.filter(r => r.result === k).length]));
    cards.forEach(c => {
      const s = el("div", "stat"); s.appendChild(el("b", "", String(c[1]))); s.appendChild(el("span", "", c[0]));
      stats.appendChild(s);
    });

    // Table rows (newest first)
    const body = $("history-body"); body.replaceChildren();
    shown.slice().reverse().forEach((r, i) => {
      const tr = el("tr");
      [String(shown.length - i), fmtDate(r.date), r.student.name, r.student.roll || "-"].forEach(x => tr.appendChild(el("td", "", x)));
      const tdRes = el("td"); tdRes.appendChild(el("span", "pill " + LOOK[r.result][2], r.result.replace(" Performance", "")));
      tr.appendChild(tdRes);
      tr.appendChild(el("td", "", r.percent + "%"));

      const tdAct = el("td");
      const view = el("button", "secondary", "View"); view.type = "button";
      view.addEventListener("click", () => {
        renderReport(r, $("detail"), null);
        $("detail").scrollIntoView({ behavior: "smooth" });
      });
      const del = el("button", "danger", "Delete"); del.type = "button";
      del.addEventListener("click", () => {
        if (confirm("Delete this prediction?")) {
          saveHistory(loadHistory().filter(x => x.id !== r.id));
          $("detail").hidden = true;
          checkHistory();
        }
      });
      tdAct.appendChild(view); tdAct.appendChild(del);
      tr.appendChild(tdAct);
      body.appendChild(tr);
    });

    const empty = $("history-empty");
    empty.hidden = shown.length > 0;
    empty.textContent = all.length ? "No predictions match your search." : "No predictions yet. Use 'Check performance' to create the first one.";
  }

  // ---------- CSV download ----------
  function downloadCsv() {
    const rows = [["Date", "Name", "Roll no", "Class", "Result", "Score %"]];
    loadHistory().forEach(r => rows.push([fmtDate(r.date), r.student.name, r.student.roll, r.student.cls, r.result, r.percent]));
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "prediction-history.csv";
    a.click();
  }

  // ---------- Tabs ----------
  function showTab(name) {
    const isCheck = name === "check";
    $("tab-check").hidden = !isCheck;
    $("tab-history").hidden = isCheck;
    $("tab-check-btn").setAttribute("aria-selected", isCheck);
    $("tab-history-btn").setAttribute("aria-selected", !isCheck);
    if (!isCheck) checkHistory();
  }

  // ---------- Wire everything up ----------
  $("tab-check-btn").addEventListener("click", () => showTab("check"));
  $("tab-history-btn").addEventListener("click", () => showTab("history"));
  $("student-form").addEventListener("submit", e => { e.preventDefault(); checkPerformance(); });
  $("student-form").addEventListener("reset", () => { $("result").hidden = true; });
  $("search").addEventListener("input", checkHistory);
  $("filter").addEventListener("change", checkHistory);
  $("csv-btn").addEventListener("click", downloadCsv);
  $("clear-btn").addEventListener("click", () => {
    if (confirm("Delete the entire prediction history? This cannot be undone.")) {
      saveHistory([]); $("detail").hidden = true; checkHistory();
    }
  });
}

// Lets the logic be tested in Node (ignored in the browser)
if (typeof module !== "undefined") module.exports = { predictPerformance, getRecommendations };
