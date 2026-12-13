
/* ============ تصحيح الكتابة مع تفسير الغلط ============ */
const WR_RULES = [
  { rx: /\bi\b/g, msg: "اكتب I بحرف كبير دايمًا، حتى في وسط الجملة.", fix: function (m) { return "I"; } },
  { rx: /\bI\s+(is|are)\b/g, msg: "مع I نستخدم am: I am، مش I is أو I are.", fix: function () { return "I am"; }, ci: true },
  { rx: /\b(he|she|it)\s+(go|do|have|make|take|like|want|need|work|live|study|play|watch|read|write|speak|come|see|think|know)\b/gi,
    msg: "مع he/she/it نضيف s للفعل في المضارع: he goes وshe likes.", ci: true,
    fix: function (m) { var p = m.split(/\s+/); var v = p[1].toLowerCase(); if (v === "have") v = "has"; else if (/(ch|sh|s|x|o)$/.test(v)) v += "es"; else if (/[^aeiou]y$/.test(v)) v = v.slice(0, -1) + "ies"; else v += "s"; return p[0] + " " + v; } },
  { rx: /\b(he|she|it)\s+don't\b/gi, msg: "مع he/she/it النفي بـdoesn't مش don't.", ci: true, fix: function (m) { return m.split(/\s+/)[0] + " doesn't"; } },
  { rx: /\ba\s+(apple|egg|hour|idea|umbrella|orange|answer|example|important|interesting|old|easy|english|island|email)\b/gi,
    msg: "قبل الصوت المتحرك نستخدم an: an apple، an hour.", ci: true, fix: function (m) { return "an " + m.split(/\s+/)[1]; } },
  { rx: /\ban\s+(book|car|house|job|man|woman|table|day|year|problem|question|test|friend|good|new)\b/gi,
    msg: "قبل الصوت الساكن نستخدم a مش an.", ci: true, fix: function (m) { return "a " + m.split(/\s+/)[1]; } },
  { rx: /\balot\b/gi, msg: "الصح كلمتين: a lot.", ci: true, fix: function () { return "a lot"; } },
  { rx: /\b(becuase|becouse|becasue|beacuse)\b/gi, msg: "إملاء: because.", ci: true, fix: function () { return "because"; } },
  { rx: /\b(recieve|recive)\b/gi, msg: "إملاء: receive (i قبل e بعد c).", ci: true, fix: function () { return "receive"; } },
  { rx: /\b(informations|advices|furnitures|equipments|homeworks)\b/gi, msg: "الكلمات دي غير معدودة: مفيش جمع بـs (information، advice).", ci: true },
  { rx: /\bI am agree\b/gi, msg: "الصح: I agree — الفعل agree مش صفة.", ci: true, fix: function () { return "I agree"; } },
  { rx: /\bmore better\b/gi, msg: "الصح: better — مينفعش more مع er.", ci: true, fix: function () { return "better"; } },
  { rx: /\bdiscuss about\b/gi, msg: "الصح: discuss something بدون about.", ci: true, fix: function () { return "discuss"; } },
  { rx: /\bexplain me\b/gi, msg: "الصح: explain to me.", ci: true, fix: function () { return "explain to me"; } },
  { rx: /\b(dont|cant|wont|isnt|didnt|doesnt|couldnt|wouldnt|shouldnt)\b/gi, msg: "ناقص apostrophe: don't، can't، didn't.", ci: true,
    fix: function (m) { var k = m.toLowerCase(); return k.replace("nt", "n't"); } },
  { rx: /\bpeople\s+(is|was)\b/gi, msg: "people جمع: people are / people were.", ci: true, fix: function (m) { return "people " + (/was/i.test(m) ? "were" : "are"); } },
  { rx: /\bI have\s+(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|\d+)\s+years\b/gi,
    msg: "العمر بـ I am ... years old، مش I have ... years.", ci: true,
    fix: function (m) { return "I am " + m.split(/\s+/)[2] + " years old"; } },
  { rx: /\bin the same time\b/gi, msg: "الصح: at the same time.", ci: true, fix: function () { return "at the same time"; } },
  { rx: /\baccording to me\b/gi, msg: "الصح: in my opinion.", ci: true, fix: function () { return "in my opinion"; } },
  { rx: /,(?=\S)/g, msg: "حط مسافة بعد الفاصلة.", fix: function () { return ", "; } },
  { rx: /\b(\w{3,})\s+\1\b/gi, msg: "فيه كلمة متكررة مرتين ورا بعض.", ci: true }
];
function checkWriting(text) {
  var issues = [], fixed = text;
  WR_RULES.forEach(function (r) {
    var src = r.ci ? new RegExp(r.rx.source, r.rx.flags) : r.rx;
    var m = text.match(src);
    if (!m) return;
    var sample = m[0];
    issues.push({ quote: sample, msg: r.msg, n: m.length });
    if (r.fix) { fixed = fixed.replace(r.ci ? new RegExp(r.rx.source, r.rx.flags) : r.rx, r.fix); }
  });
  if (!/^[A-Z]/.test(text.trim())) issues.push({ quote: text.trim().slice(0, 12) + "…", msg: "ابدأ أول جملة بحرف كبير.", n: 1 });
  if (!/[.!?]\s*$/.test(text.trim())) issues.push({ quote: "…" + text.trim().slice(-12), msg: "اقفل الجملة بعلامة ترقيم (. أو ! أو ?).", n: 1 });
  return { issues: issues, fixed: fixed };
}
function reviewWriting() {
  var el = document.getElementById("writingInput");
  var t = el ? el.value.trim() : "";
  var fb = document.getElementById("writingFeedback");
  if (!fb) return;
  if (!t) { fb.innerHTML = '<div class="feedback warning">اكتب بعض الجمل الأول حتى نراجعها.</div>'; return; }
  var res = checkWriting(t);
  var w = writings[writingIndex] || { min: 4 };
  var words = t.split(/\s+/).filter(Boolean).length;
  var sentences = t.split(/[.!?]+/).filter(function (x) { return x.trim(); }).length;
  var score = Math.max(40, 100 - res.issues.length * 8);
  var html = '<div class="panel" style="margin-top:14px"><div class="goalrow"><b>تقييم الكتابة</b><span class="xpchip">' + score + '/100</span></div>' +
    '<p class="mini">' + sentences + " جملة • " + words + " كلمة • " + res.issues.length + " ملاحظة</p>";
  if (res.issues.length) {
    html += '<div class="exercise" style="margin-top:10px"><b>الملاحظات وليه:</b><ul style="margin:8px 0;padding-inline-start:18px">' +
      res.issues.map(function (i) {
        return '<li style="margin:8px 0"><span dir="ltr" style="color:#ffd79a">' + esc(i.quote) + "</span><br>" + i.msg + (i.n > 1 ? " (تكررت " + i.n + " مرات)" : "") + "</li>";
      }).join("") + "</ul></div>";
    html += '<div class="exercise" style="margin-top:10px"><b>النص بعد التصحيح:</b><p dir="ltr" style="text-align:left;line-height:1.9">' + esc(res.fixed) + "</p>" +
      '<button class="btn soft" style="margin-top:8px" onclick="speakText(this.dataset.s)" data-s="' + esc(res.fixed).replace(/"/g, "&quot;") + '"><svg class=ic><use href=#i-speaker></use></svg> اسمع النص</button></div>';
  } else {
    html += '<div class="feedback success" style="margin-top:10px"><b>مفيش أخطاء من النوع اللي بنقيسه ✓</b><br>راجع بنفسك: هل كل جملة ليها فاعل وفعل؟ هل الأفعال في الزمن الصح؟</div>';
  }
  if (sentences < (w.min || 4)) html += '<div class="feedback warning" style="margin-top:10px">التمرين بيطلب ' + (w.min || 4) + " جمل على الأقل، وانت كتبت " + sentences + ".</div>";
  html += "</div>";
  fb.innerHTML = html;
}

/* ============ القصص المتدرجة ============ */
let storyIndex = 0, storyLv = "A1";
function storyLevels() { var seen = {}; var out = []; stories.forEach(function (s) { if (!seen[s.level]) { seen[s.level] = 1; out.push(s.level); } }); return out; }
function storyLevel(l) { storyLv = l; for (var k = 0; k < stories.length; k++) { if (stories[k].level === l) { storyIndex = k; break; } } renderStories(); }
function renderStories() {
  var tabs = document.getElementById("storyTabs"); var box = document.getElementById("storyBox");
  if (!tabs || !box) return;
  var levels = storyLevels();
  if (levels.indexOf(storyLv) < 0) storyLv = levels[0];
  if (stories[storyIndex].level !== storyLv) { for (var k = 0; k < stories.length; k++) { if (stories[k].level === storyLv) { storyIndex = k; break; } } }
  tabs.innerHTML = levels.map(function (l) { var n = stories.filter(function (s) { return s.level === l; }).length; return '<button class="' + (l === storyLv ? "on" : "") + '" data-lv="' + l + '" onclick="storyLevel(this.dataset.lv)">' + l + " (" + n + ")</button>"; }).join("");
  var list = stories.map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.level === storyLv; });
  var listHtml = '<div class="panel" style="margin-bottom:14px"><div class="head" style="margin-top:0"><h2>مكتبة ' + storyLv + '</h2><span class="mini">' + list.length + ' قصص</span></div>' + list.map(function (x) { return '<button class="hubrow" style="margin-bottom:8px" data-i="' + x.i + '" onclick="showStory(+this.dataset.i)"><span class="hubico"><svg class=ic><use href=#i-bookopen></use></svg></span><span class="hubtxt"><b>' + x.s.title + '</b><small>' + x.s.text.split(" ").length + ' كلمة</small></span><span class="hubarrow">‹</span></button>'; }).join("") + "</div>";
  var s = stories[storyIndex];
  box.innerHTML = listHtml + '<div class="panel"><span class="badge">' + s.level + ' • قصة</span><h2>' + s.title + '</h2>' + '<p dir="ltr" style="text-align:left;line-height:2;font-size:15px">' + s.text + "</p>" + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" onclick="speakText(this.dataset.s)" data-s="' + s.text.replace(/"/g, "&quot;") + '"><svg class=ic><use href=#i-speaker></use></svg> اسمع القصة</button><button class="btn soft" onclick="toggleStoryAr()">إظهار الترجمة</button><button class="btn soft" onclick="saveStoryWords()">احفظ كلمات القصة</button></div>' + '<div id="storyAr" style="display:none;margin-top:12px"><p class="muted" style="line-height:2">' + s.ar + "</p></div></div>" + '<div class="panel" style="margin-top:14px"><h3>اختبر فهمك</h3>' + s.qs.map(function (q, qi) { return '<div style="margin:14px 0"><b dir="auto" style="display:block;margin-bottom:8px">' + (qi + 1) + ". " + q[0] + "</b>" + q[1].map(function (o, j) { return '<button class="option" id="sq' + qi + "_" + j + '" onclick="storyAnswer(' + qi + "," + j + ')">' + o + "</button>"; }).join("") + '<div id="sqf' + qi + '"></div></div>'; }).join("") + "</div>";
}
function showStory(i) { storyIndex = i; renderStories(); window.scrollTo(0, 0); }
function toggleStoryAr() {
  const el = document.getElementById("storyAr");
  if (el) el.style.display = el.style.display === "none" ? "block" : "none";
}
function storyAnswer(qi, j) {
  const s = stories[storyIndex], q = s.qs[qi], ok = j === q[2];
  document.querySelectorAll('[id^=sq' + qi + "_]").forEach(function (b, k) {
    if (k === q[2]) b.classList.add("correct");
    else if (k === j) b.classList.add("wrong");
    b.onclick = null;
  });
  const f = document.getElementById("sqf" + qi);
  if (f) f.innerHTML = '<div class="feedback ' + (ok ? "success" : "warning") + '" style="margin-top:8px">' + (ok ? "صح ✓" : "الإجابة الصح: " + q[1][q[2]]) + "</div>";
  if (ok) { state.points += 1; save(); }
}
function saveStoryWords() {
  const s = stories[storyIndex];
  let n = 0;
  s.text.split(/\s+/).forEach(function (w) {
    const clean = w.replace(/[^A-Za-z'-]/g, "");
    if (clean && dictLookup(clean) && !myWordList().some(function (x) { return x.en.toLowerCase() === clean.toLowerCase(); })) { saveWord(clean); n++; }
  });
  toast(n ? "اتحفظت " + n + " كلمة من القصة" : "كلمات القصة محفوظة عندك بالفعل");
}

/* ============ تدريب IELTS / TOEFL ============ */
let examMode = "ielts", examReading = 0, examCue = 0;
function renderExams(mode) {
  if (mode) examMode = mode;
  const box = document.getElementById("examBox");
  const tabs = document.getElementById("examTabs");
  if (!box || !tabs) return;
  tabs.innerHTML = [["ielts", "IELTS"], ["toefl", "TOEFL"]].map(function (t) {
    return '<button class="' + (examMode === t[0] ? "on" : "") + '" onclick="renderExams(\'' + t[0] + '\')">' + t[1] + "</button>";
  }).join("");
  box.innerHTML = examMode === "ielts" ? ieltsHTML() : toeflHTML();
}
function examReadingHTML(list, prefix) {
  if (examReading >= list.length) examReading = 0;
  const r = list[examReading];
  return '<div class="panel"><div class="goalrow"><h2 style="margin:0">' + r.title + "</h2>" +
    '<span class="mini">' + (examReading + 1) + " من " + list.length + "</span></div>" +
    '<p dir="ltr" style="text-align:left;line-height:2;font-size:14px">' + r.text + "</p>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn soft" onclick="examNextReading(' + list.length + ')">نص تاني</button>' +
    '<button class="btn soft" onclick="speakText(this.dataset.s)" data-s="' + r.text.replace(/"/g, "&quot;") + '"><svg class=ic><use href=#i-speaker></use></svg> اسمع النص</button></div></div>' +
    '<div class="panel" style="margin-top:14px"><h3>أسئلة الفهم</h3>' +
    r.qs.map(function (q, qi) {
      return '<div style="margin:14px 0"><b dir="auto" style="display:block;margin-bottom:8px">' + (qi + 1) + ". " + q[0] + "</b>" +
        q[1].map(function (o, j) { return '<button class="option" id="' + prefix + qi + "_" + j + '" onclick="examAnswer(\'' + prefix + '\',' + qi + "," + j + ')">' + o + "</button>"; }).join("") +
        '<div id="' + prefix + 'f' + qi + '"></div></div>';
    }).join("") + "</div>";
}
function examNextReading(n) { examReading = (examReading + 1) % n; renderExams(); }
function examAnswer(prefix, qi, j) {
  const list = examMode === "ielts" ? exams.ielts.reading : exams.toefl.reading;
  const q = list[examReading].qs[qi];
  const ok = j === q[2];
  document.querySelectorAll("[id^=" + prefix + qi + "_]").forEach(function (b, k) {
    if (k === q[2]) b.classList.add("correct");
    else if (k === j) b.classList.add("wrong");
    b.onclick = null;
  });
  const f = document.getElementById(prefix + "f" + qi);
  if (f) f.innerHTML = '<div class="feedback ' + (ok ? "success" : "warning") + '" style="margin-top:8px">' + (ok ? "صح ✓" : "الإجابة الصح: " + q[1][q[2]]) + "</div>";
}
let drillState = null;
function examDrill() {
  const pool = QUIZ_POOL.filter(function (q) { return q.lv === "C1" || q.lv === "C2"; });
  drillState = { items: qPick(pool, 10), i: 0, right: 0 };
  renderDrill();
}
function renderDrill() {
  const box = document.getElementById("examDrill");
  if (!box || !drillState) return;
  const st = drillState;
  if (st.i >= st.items.length) {
    box.innerHTML = '<div style="text-align:center;padding:8px"><h2>' + st.right + "/" + st.items.length + '</h2><p class="muted">تدريب نمط الامتحان — C1/C2</p><button class="btn" onclick="examDrill()">جولة تانية</button></div>';
    return;
  }
  const q = st.items[st.i];
  box.innerHTML = '<div><div class="goalrow"><b>سؤال ' + (st.i + 1) + " من " + st.items.length + '</b><span class="xpchip">' + st.right + " صح</span></div>" +
    '<div dir="auto" style="font-weight:bold;margin:10px 0">' + q.q + "</div>" +
    q.o.map(function (o, j) { return '<button class="option" id="ed' + j + '" onclick="drillAnswer(' + j + ')">' + o + "</button>"; }).join("") +
    '<div id="edFeed"></div></div>';
}
function drillAnswer(j) {
  const st = drillState, q = st.items[st.i], ok = j === q.a;
  if (ok) st.right++;
  document.querySelectorAll("[id^=ed]").forEach(function (b, k) {
    if (k === q.a) b.classList.add("correct");
    else if (k === j) b.classList.add("wrong");
    b.onclick = null;
  });
  document.getElementById("edFeed").innerHTML = '<div class="feedback ' + (ok ? "success" : "warning") + '">' + (ok ? "صح ✓" : "الإجابة: " + q.o[q.a]) +
    ' <button class="btn soft" style="margin-right:8px;padding:4px 10px;font-size:11px" onclick="drillNext()">التالي</button></div>';
}
function drillNext() { drillState.i++; renderDrill(); }
function ieltsHTML() {
  const c = exams.ielts.cueCards[examCue] || exams.ielts.cueCards[0];
  return '<div class="panel"><h2>Speaking Part 2 — بطاقة موقف</h2><p class="muted" style="font-size:12px">عندك دقيقة تحضّر، وبعدها اتكلم دقيقتين. سجّل نفسك أو اتكلم بصوت عالي، وبعدها اسمع النموذج.</p>' +
    '<span class="badge">Cue card ' + (examCue + 1) + " من " + exams.ielts.cueCards.length + "</span>" +
    '<h3 dir="ltr" style="text-align:left">' + c.topic + "</h3><ul>" + c.points.map(function (p) { return '<li dir="auto">' + p + "</li>"; }).join("") + "</ul>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="examNextCue()">بطاقة تانية</button>' +
    '<button class="btn soft" onclick="toggleExamModel()">إظهار نموذج الإجابة</button></div>' +
    '<div id="examModel" style="display:none;margin-top:12px"><p dir="ltr" style="text-align:left;line-height:1.9">' + c.model + "</p>" +
    '<button class="btn soft" onclick="speakText(this.dataset.s)" data-s="' + c.model.replace(/"/g, "&quot;") + '"><svg class=ic><use href=#i-speaker></use></svg> اسمع النموذج</button></div></div>' +
    '<div class="panel" style="margin-top:14px"><h2>Writing Task 2</h2>' +
    exams.ielts.writing.map(function (w, i) {
      return '<div style="margin:14px 0"><b dir="auto">' + (i + 1) + ". " + w.prompt + "</b>" +
        '<p class="mini">' + w.min + '+ كلمة</p><textarea class="field" id="ew' + i + '" placeholder="Write your answer here..." dir="ltr" style="min-height:110px"></textarea>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn soft" onclick="checkExamWriting(' + i + ')">صحح كتابتي</button>' +
        '<button class="btn gray" onclick="toggleWritingModel(' + i + ')">النموذج</button></div>' +
        '<div id="ewf' + i + '"></div><div id="em' + i + '" style="display:none"><p dir="ltr" style="text-align:left;line-height:1.9;font-size:13px">' + w.model + "</p></div></div>";
    }).join("") + "</div>" +
    '<div style="margin-top:14px">' + examReadingHTML(exams.ielts.reading, "ir") + "</div>" +
    '<div class="panel" style="margin-top:14px"><h2>تدريب على نمط الأسئلة</h2><p class="muted" style="font-size:12px">١٠ أسئلة من مستوى C1/C2 بنفس التصحيح الفوري.</p><button class="btn" onclick="examDrill()">ابدأ ١٠ أسئلة</button><div id="examDrill" style="margin-top:12px"></div></div>';
}
function toeflHTML() {
  return '<div class="panel"><h2>Speaking — Independent Task</h2><p class="muted" style="font-size:12px">١٥ ثانية تحضير و٤٥ ثانية كلام. جاوب برأي + سبب + مثال.</p>' +
    exams.toefl.speaking.map(function (s, i) {
      return '<div style="margin:14px 0"><b dir="auto">' + (i + 1) + ". " + s.prompt + "</b>" +
        '<div style="display:flex;gap:8px;margin-top:8px"><button class="btn soft" onclick="toggleTOEFLModel(' + i + ')">إظهار نموذج</button></div>' +
        '<div id="tm' + i + '" style="display:none;margin-top:10px"><p dir="ltr" style="text-align:left;line-height:1.9;font-size:13px">' + s.model + "</p>" +
        '<button class="btn soft" onclick="speakText(this.dataset.s)" data-s="' + s.model.replace(/"/g, "&quot;") + '"><svg class=ic><use href=#i-speaker></use></svg> اسمع</button></div></div>';
    }).join("") + "</div>" +
    '<div style="margin-top:14px">' + examReadingHTML(exams.toefl.reading, "tr") + "</div>" +
    '<div class="panel" style="margin-top:14px"><h2>Structure — Written Expression</h2><p class="muted" style="font-size:12px">١٠ أسئلة قواعد بمستوى متقدم، زي جزء Structure في التوفل.</p><button class="btn" onclick="examDrill()">ابدأ ١٠ أسئلة</button><div id="examDrill" style="margin-top:12px"></div></div>';
}
function examNextCue() { examCue = (examCue + 1) % exams.ielts.cueCards.length; renderExams(); }
function toggleExamModel() {
  const el = document.getElementById("examModel");
  if (el) el.style.display = el.style.display === "none" ? "block" : "none";
}
function toggleWritingModel(i) {
  const el = document.getElementById("em" + i);
  if (el) el.style.display = el.style.display === "none" ? "block" : "none";
}
function toggleTOEFLModel(i) {
  const el = document.getElementById("tm" + i);
  if (el) el.style.display = el.style.display === "none" ? "block" : "none";
}
function checkExamWriting(i) {
  const t = (document.getElementById("ew" + i).value || "").trim();
  const out = document.getElementById("ewf" + i);
  if (!t) { out.innerHTML = '<div class="feedback warning" style="margin-top:8px">اكتب إجابتك الأول.</div>'; return; }
  const res = checkWriting(t), words = t.split(/\s+/).filter(Boolean).length;
  out.innerHTML = '<div class="feedback ' + (res.issues.length ? "warning" : "success") + '" style="margin-top:8px"><b>' + words + " كلمة</b>" +
    (words < exams.ielts.writing[i].min ? " — المطلوب " + exams.ielts.writing[i].min + " كلمة على الأقل" : "") +
    (res.issues.length ? "<ul>" + res.issues.map(function (x) { return "<li>" + x.msg + "</li>"; }).join("") + "</ul>" : "<br>مفيش أخطاء من النوع اللي بنقيسه.") +
    "</div>";
}

/* ============ قصة جديدة (توليد) ============ */
let genLv = "A1";
function genLevel(lv) {
  genLv = lv;
  document.querySelectorAll("#genLevels .chip").forEach(function (b) { b.classList.toggle("on", b.dataset.lv === lv); });
}
function genTitles() { try { return JSON.parse(localStorage.getItem("emaStoryTitles") || "[]"); } catch (e) { return []; } }
function genRemember(t) {
  const a = genTitles().filter(function (x) { return x !== t; });
  a.unshift(t);
  try { localStorage.setItem("emaStoryTitles", JSON.stringify(a.slice(0, 40))); } catch (e) {}
}
async function genStory() {
  const btn = document.getElementById("genBtn"), st = document.getElementById("genStatus"), out = document.getElementById("genStory");
  if (!st || !out) return;
  if (typeof isGuestUser === "function" && isGuestUser()) { toast("القصص الجديدة للحسابات. اعمل حساب مجاني."); return; }
  btn.disabled = true; st.textContent = "بكتبلك قصة على مستوى " + genLv + "...";
  try {
    const r = await fetch(CHAT_API.replace(/\/chat$/, "/story"), {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ level: genLv, avoid: genTitles() })
    });
    if (r.status === 429) { st.textContent = "وصلت حد القصص النهاردة. اقرأ من المكتبة تحت أو ارجع بكرة."; btn.disabled = false; return; }
    if (!r.ok) throw new Error("story " + r.status);
    const s = await r.json();
    genRemember(s.title);
    const gloss = (s.gloss || []).map(function (g) {
      return '<div style="display:flex;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)"><b dir="ltr" style="min-width:110px">' + g[0] + '</b><span class="muted">' + g[1] + "</span></div>";
    }).join("");
    const qs = (s.qs || []).map(function (q, qi) {
      return '<div style="margin:14px 0"><b style="display:block;margin-bottom:8px;font-size:13px">' + (qi + 1) + ". " + q.q + "</b>" +
        q.opts.map(function (o, j) { return '<button class="option" data-ok="' + (j === q.a ? "1" : "0") + '" onclick="genAns(this,' + (j === q.a) + ')">' + o + "</button>"; }).join("") + "</div>";
    }).join("");
    out.innerHTML = '<div class="panel" style="margin-top:12px"><span class="badge">' + s.level + " • " + (s.genre || "قصة") + "</span>" +
      '<h2 style="margin:8px 0">' + s.title + "</h2>" +
      '<button class="btn soft" onclick="speakText(this.dataset.s)" data-s="' + String(s.text).replace(/"/g, "&quot;") + '" style="margin-bottom:10px"><svg class=ic><use href=#i-speaker></use></svg> اسمع القصة</button>' +
      '<p dir="ltr" style="text-align:left;line-height:2;font-size:15px">' + s.text + "</p>" +
      (gloss ? "<h3 style='margin-top:16px'>كلمات من القصة</h3>" + gloss : "") +
      (qs ? "<h3 style='margin-top:16px'>أسئلة الفهم</h3>" + qs : "") + "</div>";
    st.textContent = "قصة جديدة على مستوى " + s.level + " — كل مرة قصة مختلفة.";
    if (typeof state !== "undefined") { state.points += 2; try { save(); } catch (e) {} }
  } catch (e) {
    st.textContent = "مش قادر أجيب قصة دلوقتي. جرّب تاني، أو اقرأ من المكتبة تحت.";
  }
  btn.disabled = false;
}
function genAns(btn, ok) {
  btn.classList.add(ok ? "correct" : "wrong");
  if (!ok) {
    const p = btn.parentNode;
    p.querySelectorAll('.option[data-ok="1"]').forEach(function (b) { b.classList.add("correct"); });
  }
}
