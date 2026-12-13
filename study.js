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
      '<button class="btn soft" style="margin-top:8px" onclick="speakText(this.dataset.s)" data-s="' + esc(res.fixed).replace(/"/g, "&quot;") + '">🔊 اسمع النص</button></div>';
  } else {
    html += '<div class="feedback success" style="margin-top:10px"><b>مفيش أخطاء من النوع اللي بنقيسه ✓</b><br>راجع بنفسك: هل كل جملة ليها فاعل وفعل؟ هل الأفعال في الزمن الصح؟</div>';
  }
  if (sentences < (w.min || 4)) html += '<div class="feedback warning" style="margin-top:10px">التمرين بيطلب ' + (w.min || 4) + " جمل على الأقل، وانت كتبت " + sentences + ".</div>";
  html += "</div>";
  fb.innerHTML = html;
}

/* ============ القصص المتدرجة ============ */
let storyIndex = 0;
function renderStories() {
  const tabs = document.getElementById("storyTabs");
  const box = document.getElementById("storyBox");
  if (!tabs || !box) return;
  tabs.innerHTML = stories.map(function (s, i) {
    return '<button class="' + (i === storyIndex ? "on" : "") + '" onclick="showStory(' + i + ')">' + s.level + "</button>";
  }).join("");
  const s = stories[storyIndex];
  box.innerHTML =
    '<div class="panel"><span class="badge">' + s.level + " • قصة</span><h2>" + s.title + "</h2>" +
    '<p dir="ltr" style="text-align:left;line-height:2;font-size:15px">' + s.text + "</p>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" onclick="speakText(this.dataset.s)" data-s="' + s.text.replace(/"/g, "&quot;") + '">🔊 اسمع القصة</button>' +
    '<button class="btn soft" onclick="toggleStoryAr()">إظهار الترجمة</button>' +
    '<button class="btn soft" onclick="saveStoryWords()">احفظ كلمات القصة</button></div>' +
    '<div id="storyAr" style="display:none;margin-top:12px"><p class="muted" style="line-height:2">' + s.ar + "</p></div>" +
    "</div>" +
    '<div class="panel" style="margin-top:14px"><h3>اختبر فهمك</h3>' +
    s.qs.map(function (q, qi) {
      return '<div style="margin:14px 0"><b dir="auto" style="display:block;margin-bottom:8px">' + (qi + 1) + ". " + q[0] + "</b>" +
        q[1].map(function (o, j) { return '<button class="option" id="sq' + qi + '_' + j + '" onclick="storyAnswer(' + qi + "," + j + ')">' + o + "</button>"; }).join("") +
        '<div id="sqf' + qi + '"></div></div>';
    }).join("") + "</div>";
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
