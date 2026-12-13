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
    `<div style="text-align:center;padding:10px 0"><div class="stat-icon" style="margin:0 auto 10px">🎯</div>`+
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
