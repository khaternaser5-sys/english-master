/* ============ مركز الاختبارات الكبير ============ */
let qCat="all",qLevel="all",quiz=null;
function qShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function qPick(a,n){return qShuffle(a).slice(0,n)}

function buildQuizPool(){
  const arPool=[],enPool=[];
  const push=(arr,v)=>{if(v&&arr.indexOf(v)<0)arr.push(v)};
  words.forEach(w=>{push(arPool,w[1]);push(enPool,w[0])});
  lessons.forEach(l=>l.phrases.forEach(p=>{push(arPool,p[1]);push(enPool,p[0])}));
  const items=[];
  const mk=(c,lv,q,ans,pool,note)=>{
    const d=qPick(pool.filter(x=>x!==ans),2);
    if(d.length<2)return;
    const o=qShuffle([ans].concat(d));
    items.push({c:c,lv:lv,q:q,o:o,a:o.indexOf(ans),w:note||""});
  };
  words.forEach(w=>{
    if(!w[0]||!w[1])return;
    mk("vocab","ALL",'What does "'+w[0]+'" mean?',w[1],arPool,'');
    mk("vocab","ALL",'إيه الكلمة الإنجليزية اللي معناها «'+w[1]+'»؟',w[0],enPool,'');
  });
  lessons.forEach(l=>l.phrases.forEach(p=>{
    mk("trans",l.level,'ترجم العبارة دي للعربي: <span dir="ltr">'+p[0]+'</span>',p[1],arPool,p[0]);
    mk("trans",l.level,'إيه العبارة الإنجليزية اللي معناها «'+p[1]+'»؟',p[0],enPool,p[1]);
  }));
  (typeof tBank!=="undefined"?tBank:[]).forEach(t=>{
    items.push({c:t.c,lv:t.lv,q:t.q,o:t.o,a:t.a,w:t.w||""});
  });
  return items;
}
const QUIZ_POOL=buildQuizPool();
const QCATS=[["all","كل الأسئلة"],["vocab","كلمات"],["trans","ترجمة"],["grammar","قواعد"],["conv","محادثة"]];
const QLEVELS=["all","A1","A2","B1","B2","C1","C2"];

function qFiltered(){
  return QUIZ_POOL.filter(i=>(qCat==="all"||i.c===qCat)&&(qLevel==="all"||i.lv===qLevel||i.lv==="ALL"));
}
function qCatCount(c){
  return QUIZ_POOL.filter(i=>(c==="all"||i.c===c)&&(qLevel==="all"||i.lv===qLevel||i.lv==="ALL")).length;
}
function renderTests(){
  quiz=null;
  const tabs=document.getElementById("testTabs");
  if(!tabs)return;
  const catRow=QCATS.map(([k,t])=>`<button class="${qCat===k?"on":""}" onclick="setQuizCat('${k}')">${t}</button>`).join("");
  const lvRow=QLEVELS.map(k=>`<button class="${qLevel===k?"on":""}" onclick="setQuizLevel('${k}')">${k==="all"?"كل المستويات":k}</button>`).join("");
  tabs.innerHTML=`<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px">${catRow}</div><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-top:6px">${lvRow}</div>`;
  document.getElementById("testTitle").textContent="اختبر نفسك";
  document.getElementById("testMeta").textContent=qFiltered().length+" سؤال متاح في اختيارك";
  const counts=QCATS.map(([k,t])=>`<div class="progressline"><span>${t}</span><b>${qCatCount(k)}</b></div>`).join("");
  document.getElementById("testBox").innerHTML=
    `<p class="muted" style="font-size:13px;margin-top:0">البنك فيه <b>${QUIZ_POOL.length}</b> سؤال: كلمات، ترجمة كاملة من الدروس، قواعد من A1 لـC2، ومحادثة بمواقف حقيقية. كل سؤال بيجي بتصحيح فوري وسبب الإجابة.</p>`+
    `<div style="margin:12px 0">${counts}</div>`+
    `<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" onclick="startQuiz(10)">اختبار سريع (١٠ أسئلة)</button><button class="btn soft" onclick="startQuiz(25)">اختبار طويل (٢٥ سؤال)</button></div>`;
}
function setQuizCat(k){qCat=k;renderTests()}
function setQuizLevel(k){qLevel=k;renderTests()}

function startQuiz(n){
  const pool=qPick(qFiltered(),n);
  if(!pool.length){toast("مفيش أسئلة في الاختيار ده");return}
  quiz={items:pool,i:0,right:0,wrong:[],answered:false};
  renderQuestion();
}
function renderQuestion(){
  const q=quiz.items[quiz.i];
  const box=document.getElementById("testBox");
  const opts=q.o.map((o,j)=>`<button class="option" id="qo${j}" onclick="answerQuiz(${j})">${o}</button>`).join("");
  const catName=(QCATS.find(c=>c[0]===q.c)||["","سؤال"])[1];
  document.getElementById("testMeta").textContent="سؤال "+(quiz.i+1)+" من "+quiz.items.length+" • "+quiz.right+" صح";
  box.innerHTML=`<div style="margin-top:6px"><span class="badge">${catName}${q.lv!=="ALL"?" • "+q.lv:""}</span>`+
    `<div dir="auto" style="font-size:16px;font-weight:bold;margin:12px 0;line-height:1.7">${q.q}</div>${opts}<div id="qfeed"></div></div>`;
}
function answerQuiz(j){
  if(quiz.answered)return;
  quiz.answered=true;
  const q=quiz.items[quiz.i];
  const ok=j===q.a;
  if(ok){quiz.right++}else{quiz.wrong.push(q)}
  q.o.forEach((_,k)=>{
    const el=document.getElementById("qo"+k);
    if(!el)return;
    if(k===q.a)el.classList.add("correct");
    else if(k===j)el.classList.add("wrong");
    el.onclick=null;
  });
  document.getElementById("qfeed").innerHTML=
    `<div class="exercise" style="margin-top:14px;border-color:${ok?"#22c55e":"#f43f5e"}">`+
    `<b>${ok?"صح ✓":"مش دقيق"}</b><p style="margin:6px 0">الإجابة الصحيحة: <b>${q.o[q.a]}</b></p>`+
    (q.w?`<p class="muted" dir="auto" style="font-size:12px;margin:0">${q.w}</p>`:"")+
    `</div><button class="btn" style="margin-top:12px" onclick="nextQuestion()">${quiz.i+1<quiz.items.length?"السؤال اللي بعده":"اعرض النتيجة"}</button>`;
}
function nextQuestion(){
  quiz.answered=false;quiz.i++;
  if(quiz.i<quiz.items.length){renderQuestion();return}
  finishQuiz();
}
function finishQuiz(){
  const n=quiz.items.length,pct=Math.round(quiz.right/n*100);
  const add=quiz.right*2;state.points+=add;save();
  const msg=pct>=90?"ممتاز! مستواك ثابت":pct>=70?"كويس جدًا، كمّل بنفس الروتين":pct>=50?"محتاج مراجعة، ابدأ بالكلمات اللي غلطت فيها":"متقلقش، راجع الدرس وجرب تاني";
  document.getElementById("testMeta").textContent="النتيجة: "+quiz.right+" من "+n;
  document.getElementById("testBox").innerHTML=
    `<div style="text-align:center;padding:10px 0"><div class="stat-icon" style="margin:0 auto 10px"><svg class=ic><use href=#i-target></use></svg></div>`+
    `<h2 style="margin:0 0 6px">${pct}%</h2><p class="muted" style="margin:0 0 4px">${quiz.right} صح من ${n} • +${add} XP</p><p>${msg}</p></div>`+
    (quiz.wrong.length?`<div class="exercise"><b>راجع الغلط:</b><ul style="margin:8px 0;padding-inline-start:18px">${quiz.wrong.map(w=>`<li style="margin:4px 0">${w.q.replace(/<[^>]+>/g,"")} → <b>${w.o[w.a]}</b></li>`).join("")}</ul><button class="btn soft" onclick="retryWrong()">أعد الأسئلة الغلط</button></div>`:"")+
    `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn" onclick="startQuiz(${n})">اختبار جديد</button><button class="btn gray" onclick="renderTests()">غيّر التصنيف</button></div>`;
}
function retryWrong(){
  if(!quiz||!quiz.wrong.length)return;
  quiz={items:qShuffle(quiz.wrong),i:0,right:0,wrong:[],answered:false};
  renderQuestion();
}
renderTests();

/* ============ امتحان تحديد المستوى ============ */
let PLC = null;
const PL_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
function renderPlacement() {
  const box = document.getElementById("placementBox");
  if (!box) return;
  if (PLC && PLC.active) return renderPlacementQ();
  const saved = state.placed;
  box.innerHTML =
    '<div class="panel">' +
    (saved
      ? '<div class="exercise" style="border-color:#22c55e"><b>مستواك المقترح: ' + saved + '</b><p class="muted" style="font-size:12px;margin:6px 0 0">تقدر تعيده في أي وقت، والنتيجة الجديدة بتحل محل القديمة.</p></div>'
      : '<p>الامتحان ١٨ سؤال، ٣ لكل مستوى من A1 لـC2، وبياخد حوالي ٦ دقايق. جاوب بسرعة وبصراحة: الهدف نعرف نبدأ منين، مش نختبرك.</p>') +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn" onclick="startPlacement()">' + (saved ? "أعد الامتحان" : "ابدأ الامتحان") + "</button>" +
    (saved ? '<button class="btn soft" onclick="openPage(\'lessons\');setLessonLevel(\'' + saved + '\')">دروس ' + saved + "</button>" : "") +
    "</div></div>" +
    '<div class="panel" style="margin-top:14px"><h3>ليه امتحان تحديد مستوى</h3><p class="muted" style="font-size:12px;line-height:2">لو بدأت من مستوى أقل من مستواك هتحس بالملل، ولو بدأت أعلى هتحس بالإحباط. الامتحان بيقيس اللي انت عارفه فعلًا في القواعد والكلمات، وبيرشحلك نقطة بداية. وتقدر تغيّرها في أي وقت من مكتبة الدروس.</p></div>';
}
function startPlacement() {
  const qs = [];
  PL_LEVELS.forEach(function (l) {
    const pool = QUIZ_POOL.filter(function (q) { return q.lv === l; });
    qPick(pool, 3).forEach(function (q) { qs.push({ q: q, lv: l }); });
  });
  if (qs.length < 6) { toast("مش كفاية أسئلة في البنك"); return; }
  PLC = { active: true, i: 0, right: 0, items: qs, answered: false, res: {} };
  PL_LEVELS.forEach(function (l) { PLC.res[l] = { n: 0, r: 0 }; });
  renderPlacementQ();
}
function renderPlacementQ() {
  const cur = PLC.items[PLC.i];
  const q = cur.q;
  const box = document.getElementById("placementBox");
  box.innerHTML =
    '<div class="panel"><div class="goalrow" style="margin-bottom:8px"><span class="mini">سؤال ' + (PLC.i + 1) + " من " + PLC.items.length + '</span><span class="mini">' + cur.lv + "</span></div>" +
    '<div dir="auto" style="font-size:16px;font-weight:bold;margin:10px 0;line-height:1.8">' + q.q + "</div>" +
    q.o.map(function (o, j) { return '<button class="option" id="plo' + j + '" onclick="placementAnswer(' + j + ')">' + o + "</button>"; }).join("") +
    '<div id="plFeed"></div></div>';
}
function placementAnswer(j) {
  if (!PLC || PLC.answered) return;
  PLC.answered = true;
  const cur = PLC.items[PLC.i], q = cur.q;
  const ok = j === q.a;
  PLC.res[cur.lv].n++;
  if (ok) { PLC.res[cur.lv].r++; PLC.right++; }
  document.querySelectorAll("[id^=plo]").forEach(function (b, k) {
    if (k === q.a) b.classList.add("correct");
    else if (k === j) b.classList.add("wrong");
    b.onclick = null;
  });
  document.getElementById("plFeed").innerHTML =
    '<div class="fb show ' + (ok ? "good" : "bad") + '"><b>' + (ok ? "صح ✓" : "الإجابة: " + q.o[q.a]) + "</b>" +
    (q.w ? '<div class="muted" dir="auto" style="font-size:12px;margin-top:4px">' + q.w + "</div>" : "") +
    '<div style="margin-top:10px"><button class="btn" onclick="placementNext()">' + (PLC.i + 1 < PLC.items.length ? "التالي" : "شوف نتيجتك") + "</button></div></div>";
}
function placementNext() {
  PLC.answered = false;
  PLC.i++;
  if (PLC.i < PLC.items.length) { renderPlacementQ(); return; }
  const res = PLC.res;
  let lvl = "A1";
  PL_LEVELS.forEach(function (l) {
    const s = res[l];
    if (s && s.n && s.r / s.n >= 0.66) lvl = l;
  });
  const total = PL_LEVELS.map(function (l) { return l + ": " + res[l].r + "/" + res[l].n; }).join(" • ");
  PLC = null;
  state.placed = lvl;
  save();
  const box = document.getElementById("placementBox");
  box.innerHTML =
    '<div class="panel" style="text-align:center"><div class="stat-icon" style="margin:0 auto 10px"><svg class=ic><use href=#i-target></use></svg></div>' +
    '<h2 style="margin:0 0 6px">مستواك: ' + lvl + "</h2>" +
    '<p class="muted" style="font-size:12px;margin:0">' + total + "</p>" +
    '<p style="margin:14px 0">نبدأ من دروس <b>' + lvl + "</b>، وأي حاجة أقل من كده تقدر تراجعها من مكتبة الدروس.</p>" +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn" onclick="openPage(\'lessons\');setLessonLevel(\'' + lvl + '\')">ابدأ من ' + lvl + "</button>" +
    '<button class="btn soft" onclick="openPage(\'path\')">خريطة المسار</button>' +
    '<button class="btn gray" onclick="renderPlacement()">أعد الامتحان</button></div></div>';
}
