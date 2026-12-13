/* ================= خريطة المسار + الجلسات + XP + الستريك + الإنجازات =================
   كل ده فوق نفس بيانات الدروس الموجودة. مفيش حسابات ولا سيرفر ولا أي أصول خارجية.
   ==================================================================================== */
const XP_GOAL_DEFAULT = 20;

const units = [
  { id: "A1-1", level: "A1", title: "البدايات", range: [1, 5] },
  { id: "A1-2", level: "A1", title: "حياتك اليومية", range: [6, 10] },
  { id: "A1-3", level: "A1", title: "في المدينة", range: [11, 15] },
  { id: "A1-4", level: "A1", title: "مهارات أساسية", range: [16, 20] },
  { id: "A2-1", level: "A2", title: "الماضي والحكاية", range: [21, 24] },
  { id: "A2-2", level: "A2", title: "خطط وتجارب", range: [25, 28] },
  { id: "A2-3", level: "A2", title: "مواقف واقعية", range: [29, 32] },
  { id: "B1-1", level: "B1", title: "خبرات وحكايات", range: [33, 38] },
  { id: "B1-2", level: "B1", title: "كلام أعمق", range: [39, 44] },
  { id: "B2-1", level: "B2", title: "افتراضات ونتائج", range: [45, 50] },
  { id: "B2-2", level: "B2", title: "حجة ونقاش", range: [51, 56] },
  { id: "C1-1", level: "C1", title: "دقة وأسلوب", range: [57, 62] },
  { id: "C1-2", level: "C1", title: "كتابة أكاديمية", range: [63, 68] },
  { id: "C2-1", level: "C2", title: "ظلال المعنى", range: [69, 74] },
  { id: "C2-2", level: "C2", title: "بلاغة وحكم", range: [75, 80] }
];

/* ---------- حالة ---------- */
function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function dayDiff(a, b) {
  if (!a || !b) return 999;
  const A = new Date(a + "T00:00:00"), B = new Date(b + "T00:00:00");
  return Math.round((B - A) / 86400000);
}
function goalXP() { return state.goal || XP_GOAL_DEFAULT; }

function ensurePathState() {
  if (typeof state.xpDay !== "string") state.xpDay = todayStr();
  if (typeof state.xpToday !== "number") state.xpToday = 0;
  if (state.xpDay !== todayStr()) { state.xpDay = todayStr(); state.xpToday = 0; }
  if (typeof state.streak !== "number") state.streak = 0;
  if (typeof state.bestStreak !== "number") state.bestStreak = state.streak || 0;
  if (typeof state.lastDay === "undefined") state.lastDay = null;
  if (!state.srs) state.srs = {};
  if (typeof state.sessions !== "number") state.sessions = 0;
  if (typeof state.perfect !== "number") state.perfect = 0;
  if (typeof state.goalDays !== "number") state.goalDays = 0;
  if (typeof state.goalHitDay !== "string") state.goalHitDay = "";
  if (typeof state.goal !== "number") state.goal = XP_GOAL_DEFAULT;
}
function markActive() {
  const t = todayStr();
  if (state.lastDay === t) return;
  const prev = state.lastDay;
  if (prev && dayDiff(prev, t) === 1) state.streak = (state.streak || 0) + 1;
  else state.streak = 1;
  state.lastDay = t;
  state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
}
let _lastPoints = null;
function trackXP() {
  ensurePathState();
  if (_lastPoints === null) { _lastPoints = state.points || 0; return; }
  const delta = (state.points || 0) - _lastPoints;
  if (delta > 0) {
    state.xpToday += delta;
    markActive();
    if (state.xpToday >= goalXP() && state.goalHitDay !== todayStr()) {
      state.goalHitDay = todayStr();
      state.goalDays++;
    }
    _lastPoints = state.points;
  }
}
function missedDay() {
  ensurePathState();
  if (!state.lastDay) return false;
  return dayDiff(state.lastDay, todayStr()) >= 2;
}


/* ---------- أيقونات SVG (بدل الإيموجي عشان تبان واحدة على كل الأجهزة) ---------- */
const ICONS = {
  fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s5 4.2 5 9a5 5 0 01-10 0c0-1.6.7-3 1.6-4.2"/><path d="M12 21a4 4 0 01-4-4c0-2.4 2-3.4 2-5.6 1.6.9 2.4 2.2 2.4 3.6"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17l-5.3 2.8 1.1-5.9L3.5 9.8l5.9-.8z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5V5.5"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 01-10 0V4z"/><path d="M7 6H5a2 2 0 000 4h2M17 6h2a2 2 0 010 4h-2"/></svg>',
  medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="6"/><path d="M9 4l3 5 3-5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z"/></svg>',
  brain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4A3 3 0 007 7a3 3 0 00-1 5.8V15a3 3 0 003 3h.5V4z"/><path d="M14.5 4A3 3 0 0117 7a3 3 0 011 5.8V15a3 3 0 01-3 3h-.5V4z"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 5v6h-6"/></svg>',
  award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.6L17 21l-1.5-7.5"/></svg>',
  flame2: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2s6 4.8 6 10a6 6 0 01-12 0c0-2 .8-3.6 1.8-4.9.4 1.5 1.3 2.3 2.2 2.3 1.2 0 1.9-1.1 1.9-2.6 0-1.6-.9-3.2-.9-4.8z"/></svg>'
};
function ico(name, cls) { return '<span class="ic' + (cls ? " " + cls : "") + '">' + (ICONS[name] || "") + "</span>"; }

/* ---------- ربط بالكود القديم من غير ما نلمسه ---------- */
const _save0 = window.save;
window.save = function () { trackXP(); _save0(); };
const _openPage0 = window.openPage;
window.openPage = function (id) {
  _openPage0(id);
  if (id === "path") renderPath();
  if (id === "awards") renderAwards();
};
const _renderStats0 = window.renderStats;
window.renderStats = function () {
  _renderStats0();
  try { renderGoalChips(); } catch (e) {}
};

/* ---------- الهدف والستريك ---------- */
function renderGoalChips() {
  ensurePathState();
  const pct = Math.min(100, Math.round(state.xpToday / goalXP() * 100));
  const streakTxt = state.streak > 0 ? (ico("fire") + " " + state.streak + " يوم") : "لسه مبدأتش";
  const goalHTML = '<div class="goalcard"><div class="goalrow"><div><b>هدف النهارده</b><br><span class="mini">' +
    state.xpToday + " من " + goalXP() + " XP</span></div><div class=\"ring\" style=\"--p:" + pct + '%\"><span>' + pct + '%</span></div></div>' +
    '<div class="bar"><i style="transform:scaleX(' + (pct/100) + ')"></i></div>' +
    '<div class="goalrow"><span><svg class=ic><use href=#i-flame></use></svg> الستريك</span><b>' + streakTxt + '</b></div>' +
    '<div class="goalrow"><span>' + ico("star") + ' إجمالي XP</span><b>' + (state.points || 0) + '</b></div>' +
    (document.getElementById("goalCard") ? "" : '<button class="btn" onclick="openPage(\'path\')">افتح خريطة المسار ←</button>') + '</div>';
  const g = document.getElementById("goalCard");
  if (g) g.innerHTML = goalHTML;
  const h = document.getElementById("homeGoal");
  if (h) h.innerHTML = '<div class="panel" style="margin:14px 0">' + goalHTML + '</div>';
  const rb = document.getElementById("reminderBox");
  if (rb) {
    rb.innerHTML = missedDay()
      ? '<div class="banner"><span style="font-size:19px"><svg class=ic><use href=#i-sun></use></svg></span><div><b>وحشتنا امبارح</b><br>مش مشكلة، ٥ دقايق وترجع تاني. جلسة واحدة كفاية النهارده.</div><button class="btn soft" style="margin-right:auto" onclick="openPage(\'path\')">ابدأ</button></div>'
      : "";
  }
  const hm = document.getElementById("homeReminder");
  if (hm) hm.innerHTML = missedDay()
    ? '<div class="banner"><span style="font-size:19px"><svg class=ic><use href=#i-sun></use></svg></span><div><b>وحشتنا امبارح</b><br>٥ دقايق وترجع للستريك. ابدأ جلسة قصيرة.</div><button class="btn soft" style="margin-right:auto" onclick="openPage(\'path\')">ابدأ</button></div>'
    : "";
}

/* ---------- الخريطة ---------- */
function nodeStatus(id) {
  if (state.done.includes(id)) return "done";
  const prev = id - 1;
  if (id === 1 || state.done.includes(prev)) return "open";
  return "locked";
}
function currentNode() {
  for (let i = 1; i <= lessons.length; i++) if (nodeStatus(i) === "open") return i;
  return null;
}
function renderPath() {
  ensurePathState();
  renderGoalChips();
  const cur = currentNode();
  const html = units.map((u) => {
    const nodes = lessons.filter((l) => l.id >= u.range[0] && l.id <= u.range[1]);
    const doneCount = nodes.filter((l) => state.done.includes(l.id)).length;
    const head = '<div class="unit-h"><b>' + u.title + '</b><span class="lvl ' + u.level + '">' + u.level + '</span><span class="mini">' + doneCount + "/" + nodes.length + '</span></div>';
    const items = nodes.map((l) => {
      const st = nodeStatus(l.id);
      const cls = st === "done" ? "done" : st === "locked" ? "locked" : (l.id === cur ? "cur" : "open");
      const label = st === "done" ? "راجع" : st === "locked" ? "مقفول" : "ابدأ";
      return '<button class="node ' + cls + '" onclick="nodeTap(' + l.id + ',' + (st === "locked") + ')">' +
        '<span class="dot">' + (st === "done" ? "✓" : l.id) + '</span>' +
        '<span class="t"><b>' + l.title + '</b><small>' + l.desc + '</small></span>' +
        '<span class="go">' + label + '</span></button>';
    }).join("");
    return '<div class="unit">' + head + '<div class="nodes">' + items + '</div></div>';
  }).join("");
  document.getElementById("pathMap").innerHTML = html;
}
function nodeTap(id, locked) {
  if (locked) { toast("النقطة دي مقفولة — خلّص اللي قبلها الأول"); return; }
  startSession(id);
}

/* ---------- بناء الأسئلة ---------- */
function shuffle(a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; }
  return x;
}
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

function allPhraseItems() {
  const out = [];
  lessons.forEach((l) => l.phrases.forEach((p, i) => {
    out.push({ key: "l" + l.id + "p" + i, lesson: l.id, en: p[0], ar: p[1], ex: p[3] });
  }));
  return out;
}
function weight(it) {
  const r = state.srs[it.key];
  if (!r) return 0.5;
  return r.w * 3 - r.r;
}
function makeQuestion(type, it, pool) {
  const others = shuffle(pool.filter((x) => x.key !== it.key && x.en !== it.en));
  if (type === "ar2en") {
    const opts = shuffle([it.en].concat(others.slice(0, 3).map((o) => o.en)));
    return { type: type, prompt: it.ar, optEn: true, opts: opts, ans: opts.indexOf(it.en), reveal: it.en, key: it.key, speak: null };
  }
  if (type === "en2ar") {
    const opts = shuffle([it.ar].concat(others.slice(0, 3).map((o) => o.ar)));
    return { type: type, prompt: it.en, optEn: false, opts: opts, ans: opts.indexOf(it.ar), reveal: it.en, key: it.key, speak: null };
  }
  if (type === "listen") {
    const opts = shuffle([it.en].concat(others.slice(0, 3).map((o) => o.en)));
    return { type: type, prompt: "اسمع الجملة واختار اللي سمعته", optEn: true, opts: opts, ans: opts.indexOf(it.en), reveal: it.en, key: it.key, speak: it.en };
  }
  // blank
  const words = it.ex.split(" ");
  if (words.length < 4) {
    const opts = shuffle([it.en].concat(others.slice(0, 3).map((o) => o.en)));
    return { type: "ar2en", prompt: it.ar, optEn: true, opts: opts, ans: opts.indexOf(it.en), reveal: it.en, key: it.key, speak: null };
  }
  const idx = 1 + Math.floor(Math.random() * (words.length - 1));
  const answer = words[idx].replace(/[.,!?]$/, "");
  const masked = words.slice(0, idx).concat("____").concat(words.slice(idx + 1)).join(" ");
  const wrongPool = shuffle(allPhraseItems().filter((x) => x.key !== it.key))
    .map((x) => (x.ex.split(" ")[1] || "").replace(/[.,!?]$/, ""))
    .filter((w) => w && w.toLowerCase() !== answer.toLowerCase());
  const opts = shuffle([answer].concat(Array.from(new Set(wrongPool)).slice(0, 3)));
  return { type: "blank", prompt: masked, optEn: true, opts: opts, ans: opts.indexOf(answer), reveal: it.ex, key: it.key, speak: it.ex };
}
function buildQuestions(lessonId) {
  ensurePathState();
  const pool = allPhraseItems();
  const own = pool.filter((x) => x.lesson === lessonId).sort((a, b) => weight(b) - weight(a));
  const picked = own.slice(0, 5);
  const review = pool.filter((x) => x.lesson !== lessonId && state.srs[x.key] && state.srs[x.key].w > 0)
    .sort((a, b) => weight(b) - weight(a)).slice(0, 3);
  const items = picked.concat(review);
  const types = ["ar2en", "listen", "en2ar", "blank"];
  return items.map((it, i) => makeQuestion(types[i % types.length], it, pool));
}

/* ---------- صوت ---------- */
let audioCtx = null;
function beep(ok) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type = "sine";
    o.frequency.value = ok ? 880 : 240;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (ok ? 0.16 : 0.3));
    o.start(); o.stop(audioCtx.currentTime + (ok ? 0.18 : 0.32));
  } catch (e) {}
}

/* ---------- الجلسة ---------- */
let SESS = null;
function startSession(lessonId) {
  ensurePathState();
  const qs = buildQuestions(lessonId);
  if (!qs.length) { toast("الدرس ده لسه مفيهوش أسئلة"); return; }
  SESS = { lessonId: lessonId, qs: qs, i: 0, correct: 0, wrong: [], answered: false };
  document.body.classList.add("sess");
  openPage("session");
  renderQuestion();
}
function typeLabel(t) {
  return t === "listen" ? "<svg class=ic><use href=#i-headphones></use></svg> استماع" : t === "blank" ? "<svg class=ic><use href=#i-pen></use></svg> أكمل الفراغ" : t === "en2ar" ? "ترجم للعربي" : "اختر الإنجليزية";
}
function renderQuestion() {
  const q = SESS.qs[SESS.i];
  const sbEl = document.getElementById("sessBody");
  if (sbEl) sbEl.style.display = "flex";
  document.getElementById("sessBar").style.width = Math.round(SESS.i / SESS.qs.length * 100) + "%";
  document.getElementById("sessCount").textContent = (SESS.i + 1) + "/" + SESS.qs.length;
  document.getElementById("sessResult").innerHTML = "";
  const opts = q.opts.map(function (o, i) {
    return '<button class="opt' + (q.optEn ? " en" : "") + '" id="o' + i + '" onclick="answerQ(' + i + ')">' + esc(o) + "</button>";
  }).join("");
  let body = "";
  if (q.type === "listen") body = '<p class="qp" style="text-align:center;font-size:34px"><svg class=ic><use href=#i-headphones></use></svg></p>';
  else if (q.type === "blank") body = '<p class="qp en" style="font-size:18px">' + esc(q.prompt) + "</p>";
  else if (q.type === "en2ar") body = '<p class="qp en">' + esc(q.prompt) + "</p>";
  else body = '<p class="qp">' + esc(q.prompt) + "</p>";
  const speakBtn = q.speak ? '<button class="btn soft" style="margin:6px 0" onclick="speakText(this.dataset.s)" data-s="' + esc(q.speak) + '"><svg class=ic><use href=#i-speaker></use></svg> اسمع</button>' : "";
  document.getElementById("sessBody").innerHTML =
    '<div class="qcard"><div class="qt">' + typeLabel(q.type) + "</div>" + body + speakBtn + opts +
    '</div><div class="fb" id="fb"></div>';
  if (q.speak) setTimeout(function () { speakText(q.speak); }, 350);
}
function answerQ(i) {
  if (!SESS || SESS.answered) return;
  SESS.answered = true;
  const q = SESS.qs[SESS.i];
  const ok = i === q.ans;
  document.querySelectorAll(".opt").forEach(function (b, j) {
    if (j === q.ans) b.classList.add("ok");
    if (j === i && !ok) b.classList.add("no");
  });
  const rec = state.srs[q.key] || { r: 0, w: 0 };
  if (ok) { SESS.correct++; rec.r++; beep(true); }
  else { SESS.wrong.push(q.key); rec.w++; beep(false); }
  rec.en = q.en || ""; rec.ar = q.reveal || ""; rec.due = srsNext(rec, ok);
  state.srs[q.key] = rec;
  const fb = document.getElementById("fb");
  fb.className = "fb show " + (ok ? "good" : "bad");
  fb.innerHTML = "<b>" + (ok ? "صح! ✓" : "مش دقيق") + "</b>" +
    (ok ? "" : 'الإجابة الصح: <span dir="ltr">' + esc(q.reveal) + "</span>") +
    '<div style="margin-top:10px"><button class="btn" onclick="nextQ()">' + (SESS.i + 1 < SESS.qs.length ? "التالي" : "شوف نتيجتك") + "</button></div>";
  if (!ok) setTimeout(function () { speakText(q.reveal); }, 450);
}
function nextQ() {
  if (!SESS) return;
  SESS.i++;
  SESS.answered = false;
  if (SESS.i >= SESS.qs.length) finishSession();
  else renderQuestion();
}
function finishSession() {
  const total = SESS.qs.length;
  const correct = SESS.correct;
  const perfect = correct === total;
  const xp = correct * 2 + (perfect ? 5 : 0);
  const before = state.points || 0;
  state.points = before + xp;
  state.sessions = (state.sessions || 0) + 1;
  if (perfect) state.perfect = (state.perfect || 0) + 1;
  const passed = correct / total >= 0.6;
  if (passed && !state.done.includes(SESS.lessonId)) state.done.push(SESS.lessonId);
  save();
  const lesson = lessons.find(function (l) { return l.id === SESS.lessonId; });
  const pct = Math.round(correct / total * 100);
  document.body.classList.remove("sess");
  document.getElementById("sessBar").style.width = "100%";
  const sb = document.getElementById("sessBody");
  sb.innerHTML = "";
  sb.style.display = "none";
  const ICON = perfect
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 01-10 0V4z"/><path d="M7 6H5a2 2 0 000 4h2M17 6h2a2 2 0 010 4h-2"/></svg>'
    : pct >= 60
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z"/></svg>';
  document.getElementById("sessResult").innerHTML =
    '<div class="result"><div class="big">' + ICON + "</div>" +
    "<h2>" + (perfect ? "جلسة كاملة!" : pct >= 60 ? "شغل حلو" : "محاولة كويسة") + "</h2>" +
    '<p class="mini">' + (lesson ? lesson.title : "") + "</p>" +
    '<div class="stats" style="grid-template-columns:repeat(3,1fr);margin:14px 0">' +
    '<div class="stat"><div><b>' + correct + "/" + total + "</b><small>إجابات صح</small></div></div>" +
    '<div class="stat"><div><b>' + pct + "%</b><small>الدقة</small></div></div>" +
    '<div class="stat"><div><b>' + xp + "</b><small>XP الجلسة</small></div></div></div>" +
    '<div class="xpchip">' + ico("star") + " إجمالي XP: " + state.points + "</div>" +
    '<p class="mini" style="margin-top:12px">' + ico("fire") + " الستريك: " + state.streak + " يوم • هدف النهارده: " + state.xpToday + "/" + goalXP() + " XP</p>" +
    (state.xpToday >= goalXP() ? '<div class="feedback success" style="text-align:right">وصلت هدف النهارده ✓</div>' : "") +
    '<div class="toolbar" style="margin-top:16px"><button class="btn" onclick="startSession(' + SESS.lessonId + ')">جلسة تانية</button>' +
    '<button class="btn soft" onclick="openPage(\'path\')">رجوع للمسار</button></div></div>';
  SESS = null;
  renderStats();
  renderPath();
}
function quitSession() {
  SESS = null;
  document.body.classList.remove("sess");
  openPage("path");
}

/* ---------- الإنجازات ---------- */
function lvDone(lv){var a=lessons.filter(function(l){return l.level===lv;});return a.length>0&&a.every(function(l){return state.done.includes(l.id);});}
function badges() {
  const a1 = lessons.filter(function (l) { return l.level === "A1"; });
  const a2 = lessons.filter(function (l) { return l.level === "A2"; });
  const a1done = a1.filter(function (l) { return state.done.includes(l.id); }).length;
  const a2done = a2.filter(function (l) { return state.done.includes(l.id); }).length;
  return [
    { icon: "target", title: "أول جلسة", desc: "خلّصت أول جلسة درس", on: (state.sessions || 0) >= 1 },
    { icon: "refresh", title: "٥ جلسات", desc: "خمس جلسات مكتملة", on: (state.sessions || 0) >= 5 },
    { icon: "book", title: "٥ دروس", desc: "خلّصت ٥ دروس", on: state.done.length >= 5 },
    { icon: "fire", title: "٣ أيام ورا بعض", desc: "ستريك ٣ أيام", on: (state.streak || 0) >= 3 },
    { icon: "award", title: "أسبوع كامل", desc: "ستريك ٧ أيام", on: (state.bestStreak || 0) >= 7 },
    { icon: "star", title: "١٠٠ XP", desc: "جمعت ١٠٠ نقطة", on: (state.points || 0) >= 100 },
    { icon: "sparkle", title: "٥٠٠ XP", desc: "جمعت ٥٠٠ نقطة", on: (state.points || 0) >= 500 },
    { icon: "sparkle", title: "جلسة كاملة", desc: "كل إجاباتك صح في جلسة", on: (state.perfect || 0) >= 1 },
    { icon: "brain", title: "٥٠ كلمة", desc: "راجعت ٥٠ كلمة", on: state.words.length >= 50 },
    { icon: "medal", title: "خلصت A1", desc: "٢٠ درس A1", on: a1done >= a1.length },
    { icon: "medal", title: "خلصت A2", desc: "١٢ درس A2", on: a2done >= a2.length },
    { icon: "medal", title: "خلصت B1", desc: "١٢ درس B1", on: lvDone("B1") },
    { icon: "medal", title: "خلصت B2", desc: "١٢ درس B2", on: lvDone("B2") },
    { icon: "medal", title: "خلصت C1", desc: "١٢ درس C1", on: lvDone("C1") },
    { icon: "medal", title: "خلصت C2", desc: "١٢ درس C2", on: lvDone("C2") },
    { icon: "calendar", title: "٥ أيام هدف", desc: "وصلت هدف اليوم ٥ مرات", on: (state.goalDays || 0) >= 5 }
  ];
}
function renderAwards() {
  ensurePathState();
  const list = badges();
  const on = list.filter(function (b) { return b.on; }).length;
  document.getElementById("awardsBox").innerHTML =
    '<div class="goalrow" style="margin-bottom:12px"><b>فتحت ' + on + " من " + list.length + " شارة</b><span class=\"xpchip\"><svg class=ic><use href=#i-star></use></svg> " + (state.points || 0) + " XP</span></div>" +
    '<div class="badges">' + list.map(function (b) {
      return '<div class="badge-card ' + (b.on ? "" : "off") + '"><span class="bi">' + ico(b.icon) + '</span><div><b>' + b.title + "</b><small>" + b.desc + "</small></div></div>";
    }).join("") + "</div>";
}

/* ---------- بدء ---------- */
ensurePathState();
_lastPoints = state.points || 0;
window.addEventListener("load", function () {
  try { renderGoalChips(); } catch (e) {}
  const hm = document.getElementById("homeReminder");
  if (hm) hm.id = "homeReminder";
});

/* ============ التكرار المتباعد + صفحة المراجعة ============ */
const SRS_STEPS = [1, 2, 4, 7, 15, 30, 60];
function srsNext(rec, ok) {
  const d = new Date();
  const days = ok ? SRS_STEPS[Math.min(Math.max(rec.r, 0), SRS_STEPS.length - 1)] : 1;
  d.setDate(d.getDate() + days);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function srsPool() {
  const out = [];
  lessons.forEach((l) => l.phrases.forEach((p, i) => {
    out.push({ key: "l" + l.id + "p" + i, en: p[0], ar: p[1], lv: l.level });
  }));
  words.forEach((w, i) => {
    if (w[0] && w[1]) out.push({ key: "w" + i, en: w[0], ar: w[1], lv: "ALL" });
  });
  return out;
}
function srsTracked() { return Object.keys(state.srs || {}).length; }
function srsDueList() {
  const t = todayStr();
  const pool = srsPool();
  const byKey = {};
  pool.forEach((p) => { byKey[p.key] = p; });
  return Object.keys(state.srs || {})
    .filter((k) => {
      const r = state.srs[k];
      if (!r) return false;
      if (!r.due) return (r.w || 0) > 0;
      return r.due <= t;
    })
    .map((k) => byKey[k] || { key: k, en: state.srs[k].en || "", ar: state.srs[k].ar || "" })
    .filter((x) => x.en && x.ar);
}
function srsMastered() {
  return Object.keys(state.srs || {}).filter((k) => {
    const r = state.srs[k];
    return r && (r.r || 0) >= 4;
  }).length;
}
let RV = null;
function renderReview() {
  const box = document.getElementById("reviewBox");
  if (!box) return;
  if (RV && RV.active) return renderReviewQ();
  const due = srsDueList();
  const tracked = srsTracked(), mastered = srsMastered();
  box.innerHTML =
    '<div class="panel"><div class="stats" style="margin-bottom:14px">' +
    '<div class="stat"><div><b>' + due.length + '</b><small>مستحقة النهارده</small></div></div>' +
    '<div class="stat"><div><b>' + tracked + '</b><small>كلمات في المراجعة</small></div></div>' +
    '<div class="stat"><div><b>' + mastered + '</b><small>ثبتت خلاص</small></div></div>' +
    "</div>" +
    (due.length
      ? '<p>عندك <b>' + due.length + "</b> كلمة مستحقة. المراجعة بتاخد حوالي " + Math.max(2, Math.ceil(due.length * 0.4)) + " دقيقة.</p>" +
        '<button class="btn" onclick="reviewStart()">ابدأ المراجعة ←</button>'
      : '<p class="muted">مفيش حاجة مستحقة دلوقتي. خلّص درس أو جلسة، وأي كلمة تغلط فيها هترجعلك تلقائيًا بكرة.</p>' +
        '<button class="btn soft" onclick="openPage(\'path\')">اعمل جلسة جديدة</button>') +
    "</div>" +
    '<div class="panel" style="margin-top:14px"><h3>إزاي بيشتغل</h3>' +
    '<p class="muted" style="font-size:12px;line-height:2">الكلمة اللي تغلط فيها بترجع بعد يوم، وبعد ما تظبطها بترجع بعد يومين، ثم ٤ أيام، ثم أسبوع، ثم أسبوعين، ثم شهر. الهدف إنك تسيبها في اللحظة اللي هتنساها فيها بالظبط، فتفضل معاك. مفيش أي بيانات بتطلع من جهازك: كل التقدم محفوظ عندك في المتصفح.</p></div>';
}
function reviewStart() {
  const due = shuffle(srsDueList()).slice(0, 12);
  if (!due.length) { renderReview(); return; }
  RV = { active: true, items: due, i: 0, right: 0, answered: false };
  renderReviewQ();
}
function renderReviewQ() {
  const it = RV.items[RV.i];
  const pool = srsPool().filter((x) => x.ar !== it.ar);
  const opts = shuffle([it.ar].concat(shuffle(pool).slice(0, 2).map((x) => x.ar)));
  RV.opts = opts;
  RV.ans = opts.indexOf(it.ar);
  const box = document.getElementById("reviewBox");
  box.innerHTML =
    '<div class="panel"><div class="goalrow" style="margin-bottom:10px"><span class="mini">' + (RV.i + 1) + " من " + RV.items.length + '</span><span class="mini">صح: ' + RV.right + "</span></div>" +
    '<div style="font-size:20px;font-weight:bold;margin:10px 0" dir="ltr">' + esc(it.en) + "</div>" +
    '<button class="btn soft" style="margin-bottom:10px" onclick="speakText(this.dataset.s)" data-s="' + esc(it.en) + '"><svg class=ic><use href=#i-speaker></use></svg> اسمعها</button>' +
    '<div id="rvOpts">' + opts.map((o, j) => '<button class="option" onclick="reviewAnswer(' + j + ')">' + esc(o) + "</button>").join("") + "</div>" +
    '<div id="rvFeed"></div></div>';
}
function reviewAnswer(j) {
  if (!RV || RV.answered) return;
  RV.answered = true;
  const it = RV.items[RV.i];
  const ok = j === RV.ans;
  const rec = state.srs[it.key] || { r: 0, w: 0 };
  if (ok) { rec.r++; RV.right++; beep(true); } else { rec.w++; beep(false); }
  rec.en = it.en; rec.ar = it.ar; rec.due = srsNext(rec, ok);
  state.srs[it.key] = rec;
  save();
  document.querySelectorAll("#rvOpts .option").forEach(function (b, k) {
    if (k === RV.ans) b.classList.add("correct");
    else if (k === j) b.classList.add("wrong");
    b.onclick = null;
  });
  document.getElementById("rvFeed").innerHTML =
    '<div class="fb show ' + (ok ? "good" : "bad") + '"><b>' + (ok ? "صح ✓" : "مش دقيق") + "</b>" +
    (ok ? "" : 'الإجابة: <b>' + esc(it.ar) + "</b>") +
    '<div style="margin-top:10px"><button class="btn" onclick="reviewNext()">' + (RV.i + 1 < RV.items.length ? "التالي" : "خلصت") + "</button></div></div>";
}
function reviewNext() {
  if (!RV) return;
  RV.answered = false;
  RV.i++;
  if (RV.i < RV.items.length) { renderReviewQ(); return; }
  const n = RV.items.length, right = RV.right;
  RV = null;
  const box = document.getElementById("reviewBox");
  box.innerHTML = '<div class="panel" style="text-align:center"><h2 style="margin:6px 0">' + Math.round((right / n) * 100) + "%</h2>" +
    '<p class="muted">' + right + " صح من " + n + ' • الكلمات اللي غلطت فيها رجعت لبكرة</p>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:10px"><button class="btn" onclick="renderReview()">رجوع للمراجعة</button><button class="btn soft" onclick="openPage(\'path\')">جلسة درس</button></div></div>';
}
