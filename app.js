/* ============ الحالة ============ */
let state=JSON.parse(localStorage.getItem("emaState")||'null')||{done:[],points:0,words:[],daily:[],pron:{},tests:{}};
if(!state.pron)state.pron={};if(!state.tests)state.tests={};if(!state.voice)state.voice="orion";
let AURA_VOICES=[
 {id:'am_michael',name:'مايكل',gender:'male',desc:'راجل أمريكي دافي وواضح — الصوت الافتراضي'},
 {id:'am_puck',name:'باك',gender:'male',desc:'راجل أمريكي حيوي وودود'},
 {id:'bm_george',name:'جورج',gender:'male',desc:'راجل بريطاني رصين وواضح'},
 {id:'af_heart',name:'هارت',gender:'female',desc:'ست أمريكية دافية وطبيعية'},
 {id:'af_bella',name:'بيلا',gender:'female',desc:'ست أمريكية واضحة ومشرقة'},
 {id:'bf_emma',name:'إيما',gender:'female',desc:'ست بريطانية هادية وواضحة'}
];
let VOICE_ALIAS={orion:"am_michael",asteria:"af_bella",zeus:"am_puck",athena:"af_heart",mutawali:"am_michael",Achird:"am_michael",Iapetus:"am_puck",Christopher:"am_michael",Guy:"am_puck"};
const AUDIO_BASE="https://english-master-f2k.pages.dev/audio/v1/";
const VOICE_SLUG={am_michael:"michael",am_puck:"puck",bm_george:"george",af_heart:"heart",af_bella:"bella",bf_emma:"emma",Christopher:"michael",Guy:"puck"};
function voiceSlug(){ var v=state.voice||"am_michael"; if(VOICE_ALIAS[v]) v=VOICE_ALIAS[v]; return VOICE_SLUG[v]||"christopher" }
async function localClip(text){
  try{
    const norm=String(text||"").replace(/\s+/g," ").trim().toLowerCase();
    if(!norm) return null;
    const slug=voiceSlug();
    const buf=await crypto.subtle.digest("SHA-256", new TextEncoder().encode(norm+"|"+slug));
    const hex=Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,"0")}).join("").slice(0,12);
    const r=await fetch(AUDIO_BASE+hex+"-"+slug+".mp3",{cache:"force-cache"});
    if(r.ok){
      const ct=String(r.headers.get("content-type")||"");
      if(ct.indexOf("audio")<0) return null;
      const b=await r.blob();
      if(b.size>800 && b.size<400000) return b;
    }
  }catch(e){}
  return null;
}
let __previewVoice=null;
function auraVoice(){
  return 'Achird';
}
function auraVoiceOld(){
  if(__previewVoice) return __previewVoice;
  try{
    var v=state.voice||"mutawali";
    if(VOICE_ALIAS[v]) v=VOICE_ALIAS[v];
    for(var i=0;i<AURA_VOICES.length;i++){ if(AURA_VOICES[i].id===v) return v }
    return "Achird";
  }catch(e){ return "Achird" }
}

let currentLesson=1,wordIndex=0,flipped=false,answers={},submitted=false;
let lessonLevel="A1",videoCat="الكل",readingIndex=0,writingIndex=0,testLevel="A1";
var __lastPts = (state.points||0);
function logActivity(){ try { var d=new Date(); var k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); state.log=state.log||{}; var diff=(state.points||0)-__lastPts; if(diff>0) state.log[k]=(state.log[k]||0)+diff; __lastPts=state.points||0; } catch(e){} }
function save(skipCloud){logActivity();if(isGuestUser()){renderStats();return}localStorage.setItem("emaState",JSON.stringify(state));renderStats();if(!skipCloud&&typeof cloudPush==="function"&&typeof sbUser!=="undefined"&&sbUser){try{cloudPush(false)}catch(e){}}}
function isGuestUser(){try{return localStorage.getItem("emaGuest")==="1"}catch(e){return false}}
function isAdminUser(){try{return !!(typeof sbUser!=="undefined"&&sbUser&&String(sbUser.email||"").toLowerCase()==="khaternaser5@gmail.com")}catch(e){return false}}
function guestBlocked(id){
  const blocked={chat:"المحادثة مع المدرّس الذكي",tests:"مركز الاختبارات",exams:"IELTS وTOEFL",writing:"تصحيح الكتابة"};
  if(!isGuestUser()||!blocked[id])return false;
  toast(blocked[id]+" للحسابات. اعمل حساب مجاني من صفحة الحساب وافتح كل حاجة.");
  return true;
}
let __toastT=null;
function toast(m){
  try{
    let t=document.getElementById("toast");
    if(!t){ t=document.createElement("div"); t.id="toast"; t.className="toast"; t.setAttribute("role","status"); document.body.appendChild(t) }
    t.textContent=m;
    t.classList.add("show");
    t.style.pointerEvents="none";
    if(__toastT) clearTimeout(__toastT);
    __toastT=setTimeout(function(){ try{ t.classList.remove("show"); t.textContent="" }catch(e){} __toastT=null }, 2400);
  }catch(e){}
}
function clearToast(){
  try{
    if(__toastT){ clearTimeout(__toastT); __toastT=null }
    const t=document.getElementById("toast");
    if(t){ t.classList.remove("show"); t.textContent="" }
  }catch(e){}
}


/* ============ دورة حياة الصفحات — كل صفحة بتنضّف نفسها ============ */
(function(){
  if(window.__emaLifecycle) return;
  window.__emaLifecycle=true;
  var timers=new Set(), intervals=new Set(), cleanups={}, cur=null;
  var _st=window.setTimeout, _ct=window.clearTimeout, _si=window.setInterval, _ci=window.clearInterval;
  window.setTimeout=function(fn,ms){ var id=_st(function(){ timers.delete(id); try{ if(typeof fn==='function') fn() }catch(e){} }, ms); timers.add(id); return id };
  window.clearTimeout=function(id){ timers.delete(id); return _ct(id) };
  window.setInterval=function(fn,ms){ var id=_si(fn,ms); intervals.add(id); return id };
  window.clearInterval=function(id){ intervals.delete(id); return _ci(id) };
  window.emaOnPage=function(page,fn){ (cleanups[page]=cleanups[page]||[]).push(fn) };
  window.emaPageTimers=function(){ return {timeouts:timers.size, intervals:intervals.size} };
  window.emaPageLeave=function(page){
    var list=cleanups[page]||[];
    for(var i=list.length-1;i>=0;i--){ try{ list[i]() }catch(e){} }
    cleanups[page]=[];
    try{ stopNeural() }catch(e){}
    try{ stopSpeech() }catch(e){}
    try{ if(window.speechSynthesis) speechSynthesis.cancel() }catch(e){}
    try{ if(ttsEl){ ttsEl.pause(); ttsEl.src="" } }catch(e){}
    try{ if(typeof hfStopAll==="function") hfStopAll() }catch(e){}
    try{ if(typeof chatStopAll==="function") chatStopAll() }catch(e){}
    try{ if(typeof chatAbortCtl!=="undefined" && chatAbortCtl){ chatAbortCtl.abort(); chatAbortCtl=null } }catch(e){}
    try{ timers.forEach(function(id){ _ct(id) }); timers.clear() }catch(e){}
    try{ intervals.forEach(function(id){ _ci(id) }); intervals.clear() }catch(e){}
    try{ window.__emaAudioOn=false }catch(e){}
    try{ window.__emaAudioMode=null }catch(e){}
    cur=null;
  };
  window.emaPageCurrent=function(){ return cur };
  window.emaPageEnter=function(page){ cur=page };
})();

/* ============ التنقل ============ */
var __extraLoading=false, __extraCbs=[];
var EXTRA_PAGES={stories:1,news:1,work:1,glossary:1,phrasebook:1,reading:1,writing:1,listening:1,videos:1,podcasts:1,exams:1,tests:1};
function extraReady(){ return window.__EMA_EXTRA===true }
function showLoadBar(on){
  var el=document.getElementById("loadBar");
  if(on){
    if(!el){
      el=document.createElement("div");
      el.id="loadBar";
      el.style.cssText="position:fixed;left:0;right:0;top:0;z-index:80;padding:10px 14px;text-align:center;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(90deg,#5b6cff,#8a5bff);box-shadow:0 2px 10px #0006";
      el.textContent="بيحمّل المحتوى...";
      document.body.appendChild(el);
    }
  } else if(el){ el.remove() }
}
function ensureExtra(cb){
  if(extraReady()){ cb(); return }
  __extraCbs.push(cb);
  if(__extraLoading) return;
  __extraLoading=true;
  var s=document.createElement("script");
  s.src="app-data-2.js?v=1";
  s.onload=function(){ __extraLoading=false; var q=__extraCbs; __extraCbs=[]; q.forEach(function(f){try{f()}catch(e){}}) };
  s.onerror=function(){ __extraLoading=false; toast("مش قادر أحمّل المحتوى. اتأكد من النت وجرب تاني."); var q=__extraCbs; __extraCbs=[]; q.forEach(function(f){try{f()}catch(e){}}) };
  document.body.appendChild(s);
}
let navCur="home";
function openPage(id,fromPop){
 if(guestBlocked(id))return;
 try{
   var _cur=document.querySelector(".page.active"); var _curId=_cur?_cur.id:"";
   if(_curId!==id) clearToast();
   if(_curId && _curId!==id){ try{ window.emaPageLeave(_curId) }catch(e){} }
   try{ window.emaPageEnter(id) }catch(e){}
   if(_curId==="chat" && id!=="chat") chatClose();
   if(id==="chat" && _curId!=="chat") chatOpenReset();
 }catch(e){}
 if(id==="admin"&&!isAdminUser()){document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));const nf=document.getElementById("notfound");if(nf)nf.classList.add("active");document.getElementById("crumb").textContent="";updateBackBar();window.scrollTo(0,0);return}
 if(EXTRA_PAGES[id] && !extraReady()){
   var cur=document.getElementById("crumb"); if(cur) cur.textContent="بيحمّل...";
   showLoadBar(true);
   ensureExtra(function(){ showLoadBar(false); openPage(id,fromPop) });
   return;
 }
 document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));
 const p=document.getElementById(id); if(p)p.classList.add("active");
 const NAVPARENT={settings:"me",stats:"me",news:"train",work:"learn",glossary:"learn",phrasebook:"learn",chat:"train","level-a1":"learn","level-a2":"learn","level-b1":"learn","level-b2":"learn","level-c1":"learn","level-c2":"learn",path:"learn",roadmap:"learn",lessons:"learn",grammar:"learn",vocab:"learn",plan:"learn",videos:"learn",podcasts:"learn",placement:"train",tests:"train",exams:"train",listening:"train",speaking:"train",reading:"train",writing:"train",stories:"train",review:"train",support:"about",games:"train",progress:"me",mydict:"me",awards:"me",account:"me"};
 const TITLES={settings:"الإعدادات",stats:"إحصائياتي",news:"أخبار ومقالات",work:"الإنجليزية للشغل",glossary:"المصطلحات",phrasebook:"عبارات السفر",chat:"المحادثة مع مدرّس ذكي","level-a1":"A1 — خطة المستوى","level-a2":"A2 — خطة المستوى","level-b1":"B1 — خطة المستوى","level-b2":"B2 — خطة المستوى","level-c1":"C1 — خطة المستوى","level-c2":"C2 — خطة المستوى",home:"الرئيسية",learn:"اتعلّم",train:"اتدرّب",me:"أنا",about:"عن الأكاديمية",support:"الدعم الفني",admin:"لوحة الإدارة",games:"ألعاب كلمات",path:"خطة التعلم",roadmap:"المستويات A1–C2",lessons:"مكتبة الدروس",grammar:"القواعد",vocab:"المفردات",plan:"خطتي اليومية",videos:"فيديوهات الشرح",podcasts:"بودكاست",placement:"تحديد المستوى",tests:"مركز الاختبارات",exams:"IELTS وTOEFL",listening:"الاستماع",speaking:"التحدث والنطق",reading:"القراءة",writing:"الكتابة",stories:"قصص متدرجة",review:"مراجعة الكلمات",progress:"تقدمي",mydict:"قاموسي",awards:"الإنجازات",account:"الحساب"};
 const navKey=NAVPARENT[id]||id;
 document.querySelectorAll(".nav button").forEach(x=>x.classList.toggle("active",x.dataset.page===navKey));
 document.getElementById("crumb").textContent=TITLES[id]||"";
 document.getElementById("sidebar").classList.remove("open");
 if(id==="progress")renderProgress();
 if(id==="stats")renderWeek();
 if(id==="settings")renderSettings();
 if(id==="session"){var sb=document.getElementById("sessBody");if(sb&&!sb.children.length){sb.innerHTML='<div class="panel" style="margin-top:14px"><h2>مفيش جلسة شغالة</h2><p class="muted">الجلسة بتفتح من «خطتي اليومية» أو من أي تمرين. اضغط تحت تبدأ واحدة.</p><button class="btn" style="margin-top:10px" onclick="openPage(&quot;plan&quot;)">افتح خطتي اليومية</button></div>'}}
 if(id==="tests")renderTests(testLevel);
 if(id==="videos")renderVideos(videoCat);
 if(id==="podcasts")renderPodcasts();
 if(id==="placement")renderPlacement();
 if(id==="review")renderReview();
 if(id==="mydict")renderMyDict();
 if(id==="stories")renderStories();
 if(id==="news")renderNews();
 if(id==="work")renderWork();
 if(id==="glossary")renderGlossary();
 if(id==="phrasebook")renderPhrasebook();
 if(id==="exams")renderExams();
 if(id==="account")renderAccount();
 if(id==="chat"){renderChat();fillVoiceSel()}
 if(id==="admin")renderAdmin();
 if(id==="games"){if(!document.getElementById("gameArea").children.length)gamePick("scramble")}
 if(id==="dictation"){if(!dictList.length)dictBuild();dictShow()}
 if(id==="reading")renderReading(readingIndex);
 if(id==="writing")renderWriting(writingIndex);
 if(id==="listening")renderListening();
 if(id==="speaking"){renderSpeaking();renderPron();}
 if(id!==navCur){ if(!fromPop){try{history.pushState({pg:id},"")}catch(e){}} navCur=id; }
 try{localStorage.setItem("emaLastPage",id)}catch(e){}
 updateBackBar();
 window.scrollTo(0,0);
}
function startHere(){
 try{ if(state&&state.done&&state.done.length){ openPage("plan"); return; } }catch(e){}
 openPage("lessons");
}
document.getElementById("menuBtn").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav button").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page)));


/* ===== ملء الشاشة للمحادثة ===== */
function chatFullscreen(){
  const on=document.body.classList.toggle("fs-chat");
  const b=document.getElementById("chatFsBtn"); if(b) b.textContent=on?"\u2922":"\u26f6";
  try{ if(on){ if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function(){}); } else { if(document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen().catch(function(){}); } }catch(e){}
  setTimeout(function(){ const l=document.getElementById("chatLog"); if(l) l.scrollTop=l.scrollHeight; },120);
}
document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&document.body.classList.contains("fs-chat")) chatFullscreen(); });

/* ============ الصوت ============ */
let voicesLoaded=[];
function loadVoices(){
 try{voicesLoaded=window.speechSynthesis?speechSynthesis.getVoices():[]}catch(e){voicesLoaded=[]}
 try{if(typeof fillVoiceSel==="function")fillVoiceSel()}catch(e){}
}
if("speechSynthesis" in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
let voicePref="auto", ratePref=1;
try{voicePref=localStorage.getItem("emaVoice")||"auto"}catch(e){}
try{var _r=parseFloat(localStorage.getItem("emaRate"));if(_r>0.5&&_r<1.6)ratePref=_r}catch(e){}
function setVoice(n){voicePref=n;try{localStorage.setItem("emaVoice",n)}catch(e){};toast("تم اختيار الصوت")}
function setRate(r){ratePref=parseFloat(r)||1;speechRate=ratePref;try{renderChatVoicePanel()}catch(e){};try{localStorage.setItem("emaRate",String(ratePref))}catch(e){}try{state.rate=ratePref;save()}catch(e){}try{toast("السرعة اتغيرت ✓")}catch(e){}}
function testVoice(){
  const line="Hi! I am Adam, your English teacher. Let us practise together.";
  let el=null;
  try{ el=new Audio(); }catch(e){}
  if(el){ el.preload="auto"; ttsEl=el; }
  fetch(TTS_API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:line})})
    .then(function(r){ if(!r.ok) throw new Error("tts"); return r.blob() })
    .then(function(blob){
      if(!el) throw new Error("no audio");
      el.src=URL.createObjectURL(blob);
      return el.play();
    })
    .then(function(){ speechStatus(true) })
    .catch(function(){ try{ browserSpeak(line); window.__lastVoiceSrc="device"; voiceSrcToast("device") }catch(e){} });
  setTimeout(function(){ if(speechWorks===null){ toast("لو مفيش صوت: شيل زرار الصامت من جنب الآيفون، وارفع الصوت، وجرّب تاني.") } }, 2200);
}
function fillVoiceSel(){
 const sel=document.getElementById("voiceSel"); if(!sel)return;
 const list=voicesLoaded.filter(function(v){return /^en/i.test(v.lang)});
 sel.innerHTML='<option value="auto">تلقائي (أفضل صوت متاح)</option>'+list.map(function(v){return '<option value="'+v.name.replace(/"/g,"&quot;")+'">'+v.name+' ('+v.lang+')</option>'}).join("");
 sel.value=voicePref;
 const rs=document.getElementById("rateSel"); if(rs)rs.value=String(ratePref);
}
function pickVoice(){
 let v=voicesLoaded.filter(x=>/en[-_]US/i.test(x.lang));
 if(!v.length)v=voicesLoaded.filter(x=>/^en/i.test(x.lang));
 if(!v.length)return null;
 if(voicePref&&voicePref!=="auto"){const chosen=voicesLoaded.find(function(x){return x.name===voicePref});if(chosen)return chosen}
 const pref=v.find(x=>/google|samantha|zira|aria|natural/i.test(x.name));
 return pref||v[0];
}
let speechQ = [], speechIdx = 0, speechWatch = null, speechToken = 0;
function speechChunks(text) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return [];
  const parts = t.match(/[^.!?]+[.!?]*\s*/g) || [t];
  const out = [];
  let buf = "";
  parts.forEach(function (p) {
    if (buf && (buf + p).length > 140) { out.push(buf.trim()); buf = p; }
    else buf += p;
  });
  if (buf.trim()) out.push(buf.trim());
  const res = [];
  out.forEach(function (c) {
    if (c.length <= 170) { res.push(c); return; }
    c.split(/,\s*/).forEach(function (s) {
      s = s.trim();
      if (!s) return;
      if (s.length > 170) { for (let i = 0; i < s.length; i += 150) res.push(s.slice(i, i + 150).trim()); }
      else res.push(s);
    });
  });
  return res.filter(Boolean);
}
function stopSpeech() {
  speechToken++;
  speechQ = []; speechIdx = 0;
  if (speechWatch) { clearInterval(speechWatch); speechWatch = null; }
  try { if ("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) {}
}
function startSpeechWatch() {
  if (speechWatch) clearInterval(speechWatch);
  speechWatch = setInterval(function () {
    try {
      if (!speechSynthesis.speaking && !speechSynthesis.pending) { clearInterval(speechWatch); speechWatch = null; return; }
      if (speechSynthesis.paused) speechSynthesis.resume();
    } catch (e) {}
  }, 4000);
}
let speechPrimed=false, lastNoAudioWarn=0, speechWorks=null;
function isIOS(){try{return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)}catch(e){return false}}
function speechStatus(ok){
  speechWorks=ok;
  const el=document.getElementById("speechState");
  if(el){el.textContent=ok?"الصوت شغال ✓":"الصوت مش طالع ✕";el.style.color=ok?"#8ff0bb":"#ff9fb0"}
}
function primeSpeech(){
 if(speechPrimed)return; speechPrimed=true;
 try{
   if(!("speechSynthesis" in window))return;
   if(!voicesLoaded.length)loadVoices();
   const u=new SpeechSynthesisUtterance(".");
   u.volume=0.01; u.rate=2; u.pitch=1; u.lang="en-US";
   speechSynthesis.speak(u);
   if(speechSynthesis.resume)speechSynthesis.resume();
 }catch(e){}
}
function warnNoAudio(){
 const now=Date.now(); if(now-lastNoAudioWarn<45000)return; lastNoAudioWarn=now;
 toast("مفيش صوت طالع من التليفون. اتأكد إن زرار الصامت (على الجنب) مش مقفول، وارفع الصوت. ولو التطبيق متثبت على الشاشة، جرّب تفتحه من المتصفح مرة.");
}
document.addEventListener("pointerdown",function(){primeSpeech()},true);
document.addEventListener("touchstart",function(){primeSpeech()},true);
function speakNext() {
  const token = speechToken;
  if (speechIdx >= speechQ.length) { if (speechWatch) { clearInterval(speechWatch); speechWatch = null; } if (typeof chatCallMode!=="undefined" && chatCallMode) setTimeout(function(){try{startChatListen()}catch(e){}},700); return; }
  const text = speechQ[speechIdx++];
  if (!voicesLoaded.length) loadVoices();
  const u = new SpeechSynthesisUtterance(text);
  const v = isIOS() ? null : pickVoice(); if (v) u.voice = v;
  u.lang = (v && v.lang) || "en-US"; u.rate = (typeof speechRate==="number"&&speechRate>0?speechRate:ratePref); u.pitch = 1; u.volume = 1;
  let started = false;
  u.onstart = function () { started = true; speechStatus(true); };
  u.onend = function () { if (token === speechToken) setTimeout(speakNext, 60); };
  u.onerror = function (ev) {
    if (!started && ev && (ev.error === "voice-unavailable" || ev.error === "synthesis-failed")) {
      try { const u2 = new SpeechSynthesisUtterance(text); u2.lang = "en-US"; u2.rate = (typeof speechRate==="number"&&speechRate>0?speechRate:ratePref); speechSynthesis.speak(u2); started = true; speechStatus(true); } catch (e) {}
    }
    if (token === speechToken) setTimeout(speakNext, 60);
  };
  try { if (speechSynthesis.resume) speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) {}
  setTimeout(function(){ if(token===speechToken && !started){ speechStatus(false); warnNoAudio(); } }, 1900);
  startSpeechWatch();
}
function speechQueueInfo() { return { chunks: speechQ.length, idx: speechIdx }; }
let ttsEl=null, ttsSeq=0, ttsUnlocked=false, ttsLastText="", ttsLastUrl=null;
function audioEl(){
  if(!ttsEl){
    ttsEl=document.createElement("audio");
    ttsEl.setAttribute("playsinline","");
    ttsEl.preload="auto";
    ttsEl.style.display="none";
    document.body.appendChild(ttsEl);
  }
  return ttsEl;
}
let AC=null, ttsSrc=null;
function ac(){
  if(AC) return AC;
  try{ const C=window.AudioContext||window.webkitAudioContext; if(!C) return null; AC=new C(); }catch(e){ AC=null }
  return AC;
}
function unlockAudio(){
  const c=ac();
  if(c){
    try{ if(c.state==="suspended") c.resume(); }catch(e){}
    try{ const b=c.createBuffer(1,1,22050), s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); }catch(e){}
  }
  if(!ttsUnlocked){
    try{
      const a=audioEl();
      a.src="data:audio/mp3;base64,//uQxAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
      const p=a.play();
      if(p&&p.then){ p.then(function(){ try{a.pause(); a.currentTime=0;}catch(e){} }).catch(function(){}) }
    }catch(e){}
    ttsUnlocked=true;
  }
}
["touchstart","touchend","click","keydown"].forEach(function(ev){
  try{ document.addEventListener(ev, unlockAudio, {passive:true}); }catch(e){ document.addEventListener(ev, unlockAudio); }
});
function stopNeural(){
  window.__emaAudioOn=false;
  if(ttsSrc){ try{ ttsSrc.onended=null; ttsSrc.stop(0); }catch(e){} ttsSrc=null; }
  if(ttsEl){ try{ ttsEl.pause(); }catch(e){} }
}
function ttsFailUi(text){
  try{
    const log=document.getElementById("chatLog");
    if(!log) return;
    const dead=!!(window.__ttsDeadUntil && Date.now()<window.__ttsDeadUntil);
    const d=document.createElement("div");
    d.className="chatwait";
    d.innerHTML = dead
      ? '<span>الصوت السحابي مقفول دلوقتي (الكوتة خلصت، بترجع الصبح). الجهاز ده مفيهوش صوت بديل — افتح التطبيق من كروم على الأندرويد وهتسمع.</span>'
      : '<span>الصوت مش قادر يشتغل.</span> <button class="btn soft" style="padding:4px 10px;font-size:12px" onclick="retrySpeak()">▶ جرّب تاني</button>';
    log.appendChild(d); log.scrollTop=log.scrollHeight;
  }catch(e){}
}
let __srcToastAt=0;
function voiceSrcToast(kind){
  const now=Date.now(); if(now-__srcToastAt<45000) return; __srcToastAt=now;
  try{ toast(kind==="device" ? "بصوت الجهاز — الصوت السحابي بترجع الصبح" : "الصوت السحابي شغال ✓") }catch(e){}
}
function retrySpeak(){ if(ttsLastText) speakText(ttsLastText) }
let silentHintShown=false;
function silentHint(){
  if(silentHintShown) return; silentHintShown=true;
  try{ toast("لو مش سامع الصوت: شيل زرار الصامت من جنب التليفون وارفع الصوت") }catch(e){}
}
async function playUrl(url, onEnd, rate){
  try{ window.__emaLastRate = (Number(rate)>0?Number(rate):1) }catch(e){}
  const c=ac();
  if(c){
    try{
      if(c.state==="suspended") await c.resume();
      if(c.state==="running"){
        const arr=await fetch(url).then(function(r){ return r.arrayBuffer() });
        const buf=await new Promise(function(res,rej){ try{ c.decodeAudioData(arr,res,rej) }catch(e){ rej(e) } });
        if(ttsSrc){ try{ ttsSrc.onended=null; ttsSrc.stop(0) }catch(e){} }
        const src=c.createBufferSource(); src.buffer=buf; src.connect(c.destination);
        src.onended=function(){ if(ttsSrc===src) ttsSrc=null; try{ onEnd&&onEnd() }catch(e){} };
        ttsSrc=src; src.start(0); window.__emaAudioOn=true;
        window.__emaAudioMode="webaudio"; window.__emaAudioState=c.state; window.__emaAudioDur=Math.round(buf.duration*10)/10;
        return "webaudio";
      }
    }catch(e){ window.__emaAudioErr=String(e&&e.message||e) }
  }
  silentHint();
  const a=audioEl();
  a.onended=function(){ try{ onEnd&&onEnd() }catch(e){} };
  a.onerror=function(){ ttsFailUi(ttsLastText) };
  a.src=url;
  try{ a.load() }catch(e){}
  try{ await a.play(); window.__emaAudioOn=true; window.__emaAudioMode="element"; window.__emaAudioState=ac()?ac().state:"none"; return "element" }
  catch(err){
    try{ a.muted=true; await a.play(); a.muted=false; window.__emaAudioMode="element-muted"; return "element-muted" }
    catch(e2){ ttsFailUi(ttsLastText); throw new Error("play blocked") }
  }
}
async function neuralSpeak(text, rate){
  const seq=++ttsSeq;
  ttsLastText=String(text||"");
  try{ stopSpeech(); }catch(e){}
  const clean=String(text).slice(0,1200);
  const voice=auraVoice();
  const r0=(Number(rate)>0?Number(rate):1);
  let blob=null;
  // 0) لو المزوّدين واقعين دلوقتي، منضيّعش وقت — صوت الجهاز فورًا
  try{ if(window.__ttsDeadUntil && Date.now() < window.__ttsDeadUntil){ throw new Error("providers down") } }catch(e){ if(String(e.message)==="providers down") throw e }
  // 1) كاش على الجهاز — نفس الجملة بنفس الصوت والسرعة مجانًا
  const key="tts2|"+voice+"|"+r0+"|"+clean;
  try{ blob=await ttsCacheGet(key) }catch(e){}
  // 1.5) مكتبة الأصوات المحلية — ملف ثابت على نفس الاستضافة، صفر كوتة
  if(!blob){ try{ blob=await localClip(clean) }catch(e){} }
  // 2) Gemini (الأساسي)
  if(!blob){
    try{
      const r=await fetch(TTS_API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:clean,voice:voice})});
      if(r.ok){ const b=await r.blob(); if(b.size>1000){ blob=new Blob([b],{type:b.type||"audio/wav"}); ttsCachePut(key,blob) } }
    }catch(e){}
  }
  // 3) Cloudflare Aura (احتياطي)
  if(!blob){
    try{
      const r2=await fetch(TTS2_API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:clean,speaker:(VOICE_ALIAS[voice]||voice)})});
      if(r2.ok){ const b2=await r2.blob(); if(b2.size>1000){ blob=new Blob([b2],{type:"audio/mpeg"}); ttsCachePut(key,blob) } }
    }catch(e){}
  }
  if(!blob){ try{ window.__ttsDeadUntil = Date.now() + 10*60*1000 }catch(e){} throw new Error("tts unavailable"); }
  try{ window.__ttsDeadUntil = 0 }catch(e){}
  if(seq!==ttsSeq) throw new Error("superseded");
  if(ttsLastUrl){ try{URL.revokeObjectURL(ttsLastUrl)}catch(e){} }
  const url=URL.createObjectURL(blob);
  ttsLastUrl=url;
  const done=function(){
    if(ttsLastUrl===url){ try{URL.revokeObjectURL(url)}catch(e){} }
    try{ hfState("واقف — دوس المايك") }catch(e){}
  };
  if(typeof hfMode!=="undefined"&&hfMode) hfState("بيتكلم...");
  await playUrl(url, done, rate);
  speechStatus(true);
}
async function ttsCacheGet(key){
  try{
    const c=await caches.open("ema-tts-v1");
    const r=await c.match(key);
    if(!r) return null;
    const b=await r.blob();
    return b.size>500?b:null;
  }catch(e){ return null }
}
async function ttsCachePut(key,blob){
  try{
    const c=await caches.open("ema-tts-v1");
    await c.put(key, new Response(blob,{headers:{"content-type":blob.type||"audio/mpeg"}}));
  }catch(e){}
}
function speakText(t, rate) {
  const text=String(t||"").trim();
  if(!text) return Promise.resolve(false);
  if(state && state.ttsOff){ return Promise.resolve(false) }
  const r=(rate!==undefined && rate!==null && Number(rate)>0) ? Number(rate) : (Number(ratePref)||1);
  stopNeural();
  return neuralSpeak(text, r).then(function(){ window.__lastVoiceSrc="cloud"; return true }).catch(function(){
    let ok=false;
    try{ if("speechSynthesis" in window && typeof browserSpeak==="function"){ browserSpeak(text, r); ok=true } }catch(e){ ok=false }
    if(ok){ window.__lastVoiceSrc="device"; voiceSrcToast("device") }
    else { window.__lastVoiceSrc="none"; ttsFailUi(text) }
    return false;
  });
}
function browserSpeak(t, rate) {
  if (!("speechSynthesis" in window)) { toast("الصوت مش مدعوم في المتصفح ده"); return; }
  if (!voicesLoaded.length) loadVoices();
  const chunks = speechChunks(t);
  if (!chunks.length) return;
  stopSpeech();
  speechRate=(Number(rate)>0?Number(rate):(Number(ratePref)||1));
  speechQ = chunks; speechIdx = 0;
  setTimeout(speakNext, 160);
}
function speakQueueInfo() { return { chunks: speechQ.length, idx: speechIdx }; }

/* ============ الدروس ============ */
function card(l){
 const done=state.done.includes(l.id);
 return `<div class="lesson-card"><div class="num">${String(l.id).padStart(2,"0")}</div><div style="flex:1"><h3>${l.title}<span class="lvl ${l.level}">${l.level}</span></h3><p>${l.desc}</p><button class="btn soft" onclick="showLesson(${l.id})">${done?"راجع الدرس":"ابدأ الدرس"} ←</button></div></div>`;
}
function renderLessons(){
 document.getElementById("homeLessons").innerHTML=lessons.slice(0,3).map(card).join("");
 const tabs=document.getElementById("lessonTabs");
 const LVN=[["A1","الأساسيات"],["A2","التواصل اليومي"],["B1","ما بعد المتوسط"],["B2","متوسط أعلى"],["C1","متقدم"],["C2","إتقان"]];
 tabs.innerHTML=LVN.map(([k,t])=>{const c=lessons.filter(l=>l.level===k).length;return `<button class="${lessonLevel===k?"on":""}" onclick="setLessonLevel('${k}')">${k} • ${t} (${c})</button>`}).join("");
 
 document.getElementById("lessonGrid").innerHTML=lessons.filter(l=>l.level===lessonLevel).map(card).join("");
 document.getElementById("lessonDetail").innerHTML="";
}
function setLessonLevel(k){lessonLevel=k;renderLessons()}
function showLesson(id){
 currentLesson=id;openPage("lessons");
 let l=lessons.find(x=>x.id===id); if(!l)return;
 const ph=(p,i)=>`<div class="phrase"><div class="en">${i+1}. ${wrapWords(p[0])}</div><div class="pron">${p[2]}</div><div>${p[1]}</div><div class="example">مثال: <span dir="ltr">${p[3]}</span> <button class="btn soft" style="padding:4px 8px;font-size:11px" onclick="speakText(this.dataset.s)" data-s="${p[0].replace(/"/g,"&quot;")}"><svg class=ic><use href=#i-speaker></use></svg></button></div></div>`;
 const tail=`<div class="exercise"><h3>تطبيق سريع <svg class=ic><use href=#i-target></use></svg></h3><p>اقرأ العبارات بصوت مسموع، ثم اختر ثلاث عبارات واكتب بها جملًا من عندك.</p><textarea class="field" id="lessonNotes" placeholder="اكتب جملك هنا..."></textarea><div style="margin-top:10px"><button class="btn soft" onclick="openPage('speaking')"><svg class=ic><use href=#i-mic></use></svg> جرّب تنطقها في تدريب النطق</button></div></div><button class="btn soft" onclick="lessonPdf(${id})" style="margin-left:8px"><svg class=ic><use href=#i-download></use></svg> تحميل الدرس PDF</button><button class="btn" onclick="completeLesson(${id})">${state.done.includes(id)?"الدرس مكتمل ✓":"أنهيت الدرس — احفظ تقدمي"}</button>`;
 const box=document.getElementById("lessonDetail");
 box.innerHTML=`<div class="panel"><div class="lesson-art">${typeof artFor==="function"?artFor(l):""}</div><div class="head" style="margin-top:0"><div><span class="badge">${l.level} • الدرس ${id}</span><h2>${l.title}</h2><p class="muted">${l.desc}</p></div></div><div class="exercise"><b>هدف الدرس:</b> ${l.goal}</div><h3>العبارات الأساسية</h3><div id="phHead">${l.phrases.slice(0,3).map((p,i)=>ph(p,i)).join("")}</div><div id="phRest"></div></div>`;
 const fill=function(){
   const rest=document.getElementById("phRest");
   if(!rest) return;
   rest.innerHTML=l.phrases.slice(3).map((p,i)=>ph(p,i+3)).join("")+tail;
 };
 if(window.requestIdleCallback) requestIdleCallback(fill,{timeout:300}); else setTimeout(fill,40);
 box.scrollIntoView({block:"start"});
}
function lessonPdf(id){
 const l=lessons.find(x=>x.id===id); if(!l){toast("الدرس غير موجود");return}
 const rows=l.phrases.map((p,i)=>`<tr><td class="n">${i+1}</td><td class="en" dir="ltr">${p[0]}</td><td class="ar">${p[1]}</td><td class="pr">${p[2]}</td></tr>`).join("");
 const ex=l.phrases.map(p=>p[3]?`<li><span dir="ltr">${p[3]}</span></li>`:"").join("");
 const html=`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${l.title} — English Master</title>
<style>
@page{size:A4;margin:16mm 14mm}
body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#1b2033;line-height:1.9;margin:0}
h1{font-size:22px;margin:0 0 4px}
.meta{color:#6b7280;font-size:12px;margin-bottom:14px}
.goal{background:#f3f5ff;border-right:4px solid #5368f5;padding:10px 12px;border-radius:8px;font-size:13px;margin:0 0 16px}
table{width:100%;border-collapse:collapse;font-size:13px}
th{background:#10172a;color:#fff;font-size:12px;padding:8px;text-align:right}
td{border-bottom:1px solid #e5e7eb;padding:9px 8px;vertical-align:top}
td.en{font-weight:bold;color:#3a4bbd;font-size:13.5px}
td.n{color:#9aa3b8;width:22px}
td.pr{color:#6b7280;font-size:11.5px}
h2{font-size:15px;margin:18px 0 8px}
ul{padding-right:18px;font-size:12.5px;margin:0}
.art{margin:0 0 12px}
.art svg{width:100%;height:auto;border-radius:10px}
footer{margin-top:22px;border-top:1px solid #e5e7eb;padding-top:8px;font-size:11px;color:#9aa3b8;display:flex;justify-content:space-between}
</style></head><body>
<h1>${l.title}</h1>
<div class="meta">المستوى ${l.level} • الدرس ${id} • English Master Academy</div>
<div class="art">${typeof artFor==="function"?artFor(l):""}</div>
<div class="goal"><b>هدف الدرس:</b> ${l.goal||l.desc||""}</div>
<h2>العبارات الأساسية</h2>
<table><thead><tr><th>#</th><th>English</th><th>المعنى بالعربي</th><th>النطق بالحروف العربية</th></tr></thead><tbody>${rows}</tbody></table>
<h2>أمثلة من الدرس</h2><ul>${ex}</ul>
<footer><span>English Master Academy — أكاديمية إتقان الإنجليزية</span><span dir="ltr">khaternaser5-sys.github.io/english-master</span></footer>
</body></html>`;
 window.__lastPdfHtml=html;
 const w=window.open("","_blank");
 if(!w){toast("المتصفح منع فتح النافذة. اسمح بالنوافذ المنبثقة وجرب تاني.");return}
 w.document.open();w.document.write(html);w.document.close();
 setTimeout(()=>{try{w.focus();w.print()}catch(e){}},700);
}
function completeLesson(id){
 if(!state.done.includes(id)){state.done.push(id);state.points+=20;save();toast("أحسنت! أضفنا 20 نقطة")}
 else toast("هذا الدرس مكتمل بالفعل");
 showLesson(id);
}


/* ============ المحادثة مع مدرّس ذكي ============ */
const CHAT_API="https://english-master-ai.khaternaser5.workers.dev/chat";
const TTS_API=CHAT_API.replace(/\/chat$/,"/tts");
const TTS2_API=CHAT_API.replace(/\/chat$/,"/tts2");
const CHAT_LIMIT=40;
let chatMsgs=[], chatBusy=false, chatRec=null, chatSceneSel="auto", chatWatchdog=null;
function chatDay(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function chatCount(){try{const o=JSON.parse(localStorage.getItem("emaChat")||"{}");return o.day===chatDay()?(o.n||0):0}catch(e){return 0}}
function chatBump(){try{localStorage.setItem("emaChat",JSON.stringify({day:chatDay(),n:chatCount()+1}))}catch(e){}}
function chatBubble(cls,text,asHtml){
 const d=document.createElement("div");d.className="bub "+cls;
 if(asHtml)d.innerHTML=text;else d.textContent=text;
 if(cls==="fix" && /القاعدة|صحّح|التصحيح/.test(String(text))){
   try{
     const inner=document.createElement("div"); inner.className="fixInner";
     while(d.firstChild) inner.appendChild(d.firstChild);
     const t=document.createElement("button"); t.className="fixToggle"; t.type="button";
     t.innerHTML='<span>التصحيح والقاعدة</span><span class="fixArrow">▸</span>';
     t.onclick=function(){ d.classList.toggle("open") };
     d.appendChild(t); d.appendChild(inner);
   }catch(e){}
 }
 return d;
}
function chatEsc(s){return String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}
function chatBidi(s){return chatEsc(s).replace(/[A-Za-z][A-Za-z0-9'’,\.\?\!;:\-]*(?:[ \t]+[A-Za-z0-9][A-Za-z0-9'’,\.\?\!;:\-]*)*/g,m=>'<bdi dir="ltr">'+m+"</bdi>")}
function renderChat(){
 const log=document.getElementById("chatLog"); if(!log)return;
 log.innerHTML="";
 if(!chatMsgs.length){
   log.appendChild(chatBubble("ai","Hi! I'm Adam. What's your name?"));
   log.appendChild(chatBubble("fix","اكتب بالإنجليزي أو اضغط المايك. تصحيحك هيظهر في كل رسالة، ولو مش فاهم حاجة اكتبها بالعربي."));
   if(speechWorks===null)log.appendChild(chatBubble("fix","لو مسمعتش صوت آدم: دوس على زرار الصوت فوق مرة واحدة، وشيل زرار الصامت من جنب التليفون."));
 }
 chatMsgs.forEach(m=>{log.appendChild(chatBubble(m.role==="user"?"me":"ai",m.content))});
 const left=document.getElementById("chatLeft");
 if(left)left.textContent=Math.max(0,CHAT_LIMIT-chatCount())+" رسالة متبقية النهارده";
 const hint=document.getElementById("chatHint");
 if(hint&&chatCount()>=CHAT_LIMIT)hint.textContent="وصلت للحد اليومي. جرب تاني بكرة، أو كمّل درس في مكتبة الدروس.";
 log.scrollTop=log.scrollHeight;
}
let chatCallMode=false;
function chatToggleCall(){
  chatStopAll();
  try{ chatMsgs=[] }catch(err){}
  try{ renderChat() }catch(err){}
  try{ toast("خلصت الجلسة. ابدأ من جديد لما تحب.") }catch(err){}
}

/* ============ زرار الحالة + لوحة الصوت + وضع المكالمة ============ */
function chatStateTap(){
  try{ primeSpeech() }catch(e){}
  const running = !!(chatRec || chatBusy || hfMode || chatCallMode);
  if(running){ try{ chatStopAll() }catch(e){}; try{ toast("وقفت") }catch(e){}; return }
  chatMic();
}
function renderChatVoicePanel(){
  const box=document.getElementById("voiceRows"); if(!box) return;
  let cur=(state.voice||"Achird"); if(VOICE_ALIAS[cur]) cur=VOICE_ALIAS[cur];
  if(cur!=="Achird"&&cur!=="Iapetus") cur="Achird";
  const grp=function(g,label){
    const list=AURA_VOICES.filter(function(v){return (v.gender||'male')===g});
    if(!list.length) return '';
    return '<div class="vgroup">'+label+'</div>'+list.map(function(v){
      const on=(cur===v.id);
      return '<div class="voicePick'+(on?' on':'')+'">'+
        '<div class="vmeta"><b>'+v.name+'</b><span>'+v.desc+'</span></div>'+
        '<button class="iconbtn vprev" onclick="previewVoice(&quot;'+v.id+'&quot;)" title="اسمع '+v.name+'" aria-label="اسمع '+v.name+'"><svg class=ic><use href=#i-speaker></use></svg></button>'+
        '<button class="btn '+(on?'':'soft')+'" onclick="setAuraVoice(&quot;'+v.id+'&quot;)" style="flex:none">'+(on?'مختار ✓':'اختار')+'</button>'+
      '</div>';
    }).join('');
  };
  box.innerHTML=grp('male','أصوات رجالية')+grp('female','أصوات نسائية');
  const sw=document.getElementById("ttsSwitch");
  if(sw){ sw.classList.toggle("on",!state.ttsOff); sw.setAttribute("aria-checked", state.ttsOff?"false":"true") }
  const r=Number(ratePref)||1;
  document.querySelectorAll("#rateRow .chip").forEach(function(b){ b.classList.toggle("on", Math.abs(parseFloat(b.dataset.r)-r)<0.01) });
  const rl=document.getElementById("rateLbl"); if(rl) rl.textContent=(r===0.8?"بطيء":(r===1.15?"سريع":"عادي"));
}
function toggleTutorVoice(){
  state.ttsOff=!state.ttsOff;
  try{ save() }catch(e){}
  if(state.ttsOff){ try{ chatStopAudio() }catch(e){} }
  renderChatVoicePanel();
  try{ hfState(state.ttsOff?"الصوت مقفول":(chatRec?"بسمعك... اتكلم":"واقف — دوس المايك")) }catch(e){}
  try{ toast(state.ttsOff?"صوت المدرّس مقفول":"صوت المدرّس شغال") }catch(e){}
}
let callTimer=null, callSecs=0, callIdleIv=null;
function callOpen(){
  try{ primeSpeech() }catch(e){}
  chatClosed=false; chatCallMode=true; hfMode=true;
  const o=document.getElementById("callOverlay"); if(o) o.classList.add("open");
  const ml=document.getElementById("callMuteLbl"); if(ml) ml.textContent=state.ttsOff?"مكتوم":"الصوت شغال";
  const mb=document.getElementById("callMuteBtn"); if(mb) mb.classList.toggle("muted",!!state.ttsOff);
  callSecs=0; callClock();
  if(callTimer) clearInterval(callTimer);
  callTimer=setInterval(callClock,1000);
  hfState("بسمعك... اتكلم");
  startChatListen();
}
function callClock(){
  callSecs++;
  const el=document.getElementById("callClock");
  if(el) el.textContent=Math.floor(callSecs/60)+":"+String(callSecs%60).padStart(2,"0");
}
function callEnd(){
  if(callIdleIv){ clearInterval(callIdleIv); callIdleIv=null }
  try{ chatStopAll() }catch(e){}
  chatCallMode=false; hfMode=false;
  if(callTimer){ clearInterval(callTimer); callTimer=null }
  const o=document.getElementById("callOverlay"); if(o) o.classList.remove("open");
  const av=document.getElementById("callAvatar"); if(av) av.classList.remove("listen","busy");
  try{ toast("خلصت المكالمة") }catch(e){}
}
function callToggleMute(){
  state.ttsOff=!state.ttsOff;
  try{ save() }catch(e){}
  const lbl=document.getElementById("callMuteLbl"); if(lbl) lbl.textContent=state.ttsOff?"مكتوم":"الصوت شغال";
  const b=document.getElementById("callMuteBtn"); if(b) b.classList.toggle("muted",!!state.ttsOff);
  renderChatVoicePanel();
  if(!state.ttsOff && chatCallMode){ try{ speakText("Okay, I am back.", ratePref) }catch(e){} }
  try{ hfState(state.ttsOff?"الصوت مقفول":(chatRec?"بسمعك... اتكلم":"واقف — دوس المايك")) }catch(e){}
}
function waitSpeechIdle(cb){
  if(callIdleIv){ clearInterval(callIdleIv); callIdleIv=null }
  let idle=0, n=0;
  setTimeout(function(){
    callIdleIv=setInterval(function(){
      n++;
      const busy=(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending))||(typeof ttsSrc!=="undefined"&&ttsSrc)||(typeof ttsEl!=="undefined"&&ttsEl&&!ttsEl.paused&&!ttsEl.ended);
      if(busy){ idle=0 } else { idle++ }
      if(idle>=2||n>160){ clearInterval(callIdleIv); callIdleIv=null; try{ cb() }catch(e){} }
    },260);
  },600);
}

let hfMode=false, hfTimer=null, hfDenied=false;
function shortState(txt){
  const t=String(txt||"");
  if(/مقفول/.test(t)) return "مكتوم";
  if(/مرفوض|مش قادر/.test(t)) return "المايك مرفوض";
  if(/بسمعك|بيسمع|اتكلم/.test(t)) return "بيسمعك";
  if(/بيفكر/.test(t)) return "بيفكر";
  if(/بيتكلم/.test(t)) return "بيتكلم";
  if(/جاهز/.test(t)) return "جاهز";
  if(/الكتابة/.test(t)) return "اكتب";
  return "واقف";
}
function hfState(txt){
  const el=document.getElementById("speechState");
  if(el){ el.textContent=shortState(txt); el.title=txt }
  const sb=document.getElementById("chatStateBtn"); if(sb) sb.setAttribute("aria-label", txt+" — دوس عشان تشغّل أو توقف");
  const dot=document.querySelector(".chead .cdot");
  if(dot){
    dot.classList.remove("ok","wait","off");
    if(/بيسمع|بسمعك|اتكلم/.test(txt)) dot.classList.add("ok");
    else if(/بيفكر|بيتكلم/.test(txt)) dot.classList.add("wait");
    else dot.classList.add("off");
  }
  const st=document.getElementById("chatStateBtn");
  if(st) st.setAttribute("data-state", /بيسمع|بسمعك/.test(txt)?"listening":(/بيفكر|بيتكلم/.test(txt)?"busy":"idle"));
  try{
    if(typeof chatCallMode!=="undefined" && chatCallMode){
      const cs=document.getElementById("callState"); if(cs) cs.textContent=txt;
      const av=document.getElementById("callAvatar");
      if(av){ av.classList.remove("listen","busy"); if(/بيسمع|بسمعك|اتكلم/.test(txt)) av.classList.add("listen"); else if(/بيفكر|بيتكلم/.test(txt)) av.classList.add("busy") }
    }
  }catch(e){}
}
let chatSeq=0, chatAbortCtl=null, chatClosed=false;
function chatStopAudio(){
  try{ stopNeural() }catch(e){}
  try{ if(window.speechSynthesis) speechSynthesis.cancel() }catch(e){}
}
function chatStopAll(){
  chatSeq++;
  try{ if(chatAbortCtl){ chatAbortCtl.abort(); chatAbortCtl=null } }catch(e){}
  try{ if(chatRec){ chatRec.onresult=null; chatRec.onend=null; chatRec.onerror=null; chatRec.abort() } }catch(e){}
  try{ chatRec=null }catch(e){}
  try{ if(hfTimer){ clearTimeout(hfTimer); hfTimer=null } }catch(e){}
  chatStopAudio();
  try{ chatBusy=false }catch(e){}
  try{ const sb=document.getElementById("chatSendBtn"); if(sb) sb.disabled=false }catch(e){}
  try{ const b=document.getElementById("chatMicBtn"); if(b){ b.classList.remove("rec"); b.innerHTML='<svg class=ic><use href=#i-mic></use></svg>' } }catch(e){}
  try{ document.querySelectorAll("#chatLog .chatwait").forEach(function(w){ w.remove() }) }catch(e){}
  try{ const sb2=document.getElementById("chatStopBtn"); if(sb2) sb2.classList.remove("busy") }catch(e){}
  try{ hfMode=false }catch(e){}
  try{ chatCallMode=false }catch(e){}
  try{ hfState("واقف — دوس المايك") }catch(e){}
}
function chatClose(){ chatClosed=true; chatStopAll(); }
function chatOpenReset(){ chatClosed=false; chatStopAll(); try{ renderChatVoicePanel() }catch(e){} }
function chatStop(){ chatStopAll(); try{ toast("وقفت كل حاجة") }catch(e){} }
function hfStopAll(){
  hfMode=false; if(hfTimer){clearTimeout(hfTimer);hfTimer=null}
  if(chatRec){try{chatRec.onend=null;chatRec.stop()}catch(e){};chatRec=null}
  try{stopNeural()}catch(e){}; try{stopSpeech()}catch(e){}
  const b=document.getElementById("chatMicBtn"); if(b){b.innerHTML="<svg class=ic><use href=#i-mic></use></svg>";b.classList.remove("rec")}
  hfState("واقف — دوس المايك");
}
function startChatListen(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){ toast("المتصفح ده مش بيدعم الكلام المباشر. اكتب في الخانة وهرد عليك بالصوت."); hfState("الكتابة متاحة"); hfMode=false; return }
 if(chatRec) return;
 if(!hfMode && window.speechSynthesis && speechSynthesis.speaking) return;
 chatRec=new SR(); chatRec.lang="en-US"; chatRec.interimResults=true; chatRec.continuous=(hfMode===true);
 const btn=document.getElementById("chatMicBtn"); if(btn){btn.textContent="⏺";btn.classList.add("rec")}
 hfState("بسمعك... اتكلم");
 let finalText="";
 chatRec.onresult=(e)=>{
   let t="";
   for(let i=0;i<e.results.length;i++){ t+=e.results[i][0].transcript }
   const inp=document.getElementById("chatInput"); if(inp) inp.value=t;
   if(hfTimer){clearTimeout(hfTimer);hfTimer=null}
   if(hfMode){ hfTimer=setTimeout(function(){ try{chatRec&&chatRec.stop()}catch(e){} }, 1300) }
 };
 chatRec.onerror=(ev)=>{
   const err=(ev&&ev.error)||"";
   if(err==="not-allowed"||err==="service-not-allowed"){
     hfDenied=true; hfMode=false;
     toast("المايك مرفوض. اسمح للموقع بالمايك من إعدادات المتصفح، أو اكتب رسالتك هنا.");
     hfState("المايك مرفوض — اكتب بدل ما تتكلم");
     const b=document.getElementById("chatMicBtn"); if(b){b.innerHTML="<svg class=ic><use href=#i-mic></use></svg>";b.classList.remove("rec")}
   } else if(err==="no-speech"){
     if(hfMode) hfState("مش سامع حاجة... اتكلم تاني");
   }
 };
 chatRec.onend=()=>{
   chatRec=null;
   const b=document.getElementById("chatMicBtn"); if(b){b.innerHTML="<svg class=ic><use href=#i-mic></use></svg>";b.classList.remove("rec")}
   const inp=document.getElementById("chatInput");
   const txt=inp?String(inp.value||"").trim():"";
   if(chatCallMode){
     if(txt){ try{ chatSend(); return }catch(e){} }
     hfState("بسمعك... اتكلم");
     setTimeout(function(){ if(chatCallMode && !chatRec) startChatListen() }, 450);
     return;
   }
   hfState(txt?"جاهز — دوس إرسال":"واقف — دوس المايك");
 };
 try{chatRec.start()}catch(e){ hfState("مش قادر أفتح المايك"); hfMode=false }
}
function chatMic(){
  primeSpeech();
  if(chatRec){ chatStopAll(); toast("وقفت السمع"); return }
  chatClosed=false; hfMode=false; chatCallMode=false;
  startChatListen();
}

function chatFixHtml(f){
 f=String(f||"").replace(/\s*(القاعدة\s*[:：])/g,"\n$1").replace(/\s*(صحّح\s*[:：])/g,"\n$1").replace(/\s*(مثال\s*[:：])/g,"\n$1").trim();
 const rule=/^\s*القاعدة\s*[:：]/.test(f);
 if(rule){
   const lines=f.split(/\n+/).map(function(x){return x.trim()}).filter(Boolean);
   const get=function(){for(var i=0;i<arguments.length;i++){var k=arguments[i];for(var j=0;j<lines.length;j++){if(lines[j].indexOf(k)===0)return lines[j].slice(k.length).replace(/^\s*[:：]\s*/,"").trim()}}return ""};
   const ruleTxt=get("القاعدة","القاعده");
   const corr=get("صحّح","صحح","التصحيح");
   const ex=get("مثال");
   let wrong="",right="";
   if(corr.indexOf("←")>=0){var parts=corr.split("←");wrong=parts[0].trim();right=parts.slice(1).join("←").trim()}
   else{right=corr}
   var html='<div class="fx">';
   if(ruleTxt)html+='<div class="fxr"><b>القاعدة:</b> '+chatBidi(ruleTxt)+'</div>';
   if(wrong||right)html+='<div class="fxp"><span class="fxw">'+chatBidi(wrong)+'</span><span class="fxarr">←</span><span class="fxg">'+chatBidi(right)+'</span></div>';
   if(ex){
     var dash=ex.indexOf("—");
     if(dash>0){html+='<div class="fxe"><b>مثال:</b><div class="fxen">'+chatEsc(ex.slice(0,dash).trim())+'</div><span class="fxgl">'+chatBidi(ex.slice(dash+1).trim())+'</span></div>'}
     else{html+='<div class="fxe"><b>مثال:</b> '+chatBidi(ex)+'</div>'}
   }
   return html+'</div>';
 }
 const re=/[A-Za-z][A-Za-z0-9'’\-]*(?:[ ,]+[A-Za-z0-9][A-Za-z0-9'’\-]*)*[.?!]?/g;
 let out='',inline='',last=0,m;
 const flush=function(){if(inline.trim()){out+='<span class="fxar">'+inline+'</span>';inline=''}};
 while((m=re.exec(f))){
   const ar=f.slice(last,m.index);
   if(ar)inline+=chatEsc(ar);
   const words=m[0].trim().split(/\s+/).length;
   if(words>=3){flush();out+='<div class="fxen">'+chatEsc(m[0].trim())+'</div>'}
   else inline+='<bdi dir="ltr">'+chatEsc(m[0])+'</bdi>';
   last=m.index+m[0].length;
 }
 inline+=chatEsc(f.slice(last));
 flush();
 return '<div class="fx"><span class="fixlbl">تصحيح:</span> '+out+'</div>';
}
function chatFixText(fix){
 const f=String(fix||"").trim();
 if(/^(سليم|سليمة|صح|صحيحة|تمام|مفيش غلط)/.test(f))return "تصحيح: الجملة سليمة ✓";
 return chatFixHtml(f);
}
function toggleChatOpts(){const b=document.getElementById("chatOpts");if(b)b.classList.toggle("open")}
function toggleScenes(){
  const m=document.getElementById("chatScenes"); if(!m) return;
  const b=document.getElementById("sceneBtn");
  const open=m.classList.toggle("open");
  if(b) b.setAttribute("aria-expanded", open?"true":"false");
}
function chatScene(k){
  chatSceneSel=k;
  try{
    document.querySelectorAll("#chatScenes .sceneItem").forEach(function(x){ x.classList.toggle("on", x.dataset.scene===k) });
    const b=document.getElementById("chatScenes"); if(b) b.classList.remove("open");
    const btn=document.getElementById("sceneBtn"); if(btn) btn.setAttribute("aria-expanded","false");
    const nm=document.querySelector('#chatScenes .sceneItem[data-scene="'+k+'"]');
    const lbl=document.getElementById("sceneName"); if(lbl&&nm) lbl.textContent=nm.textContent.trim();
  }catch(e){}
  try{ toast("الموقف: "+((document.querySelector('#chatScenes .sceneItem[data-scene="'+k+'"]')||{}).textContent||"").trim()) }catch(e){}
}

async function chatCall(history){
 try{ chatAbortCtl=new AbortController() }catch(e){ chatAbortCtl=null }
 const r=await fetch(CHAT_API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({messages:history.slice(-16),scene:chatSceneSel}),signal:(chatAbortCtl?chatAbortCtl.signal:undefined)});
 let data=null; try{data=await r.json()}catch(e){}
 if(!r.ok){
   const err=new Error((data&&data.error)||("http "+r.status));
   err.status=r.status; err.scope=data&&data.scope;
   throw err;
 }
 if(!data||!data.reply||!data.fix)throw new Error("incomplete");
 return {reply:String(data.reply).trim(),fix:String(data.fix).trim()};
}
async function chatSend(){
 if(chatBusy)return;
 chatClosed=false;
 const mySeq=chatSeq;
 const inp=document.getElementById("chatInput"); if(!inp)return;
 const text=(inp.value||"").trim(); if(!text)return;
 if(chatCount()>=CHAT_LIMIT){toast("وصلت للحد اليومي");return}
 inp.value=""; chatBusy=true;
 const log=document.getElementById("chatLog");
 const sendBtn=document.getElementById("chatSendBtn"); if(sendBtn)sendBtn.disabled=true;
 const history=chatMsgs.concat([{role:"user",content:text}]);
 const wait=document.createElement("div");wait.className="chatwait";wait.textContent="بيفكر...";log.appendChild(wait);
 try{ const sb0=document.getElementById("chatStopBtn"); if(sb0) sb0.classList.add("busy") }catch(e){}
 if(hfMode) hfState("بيفكر...");
 log.appendChild(chatBubble("me",text)); log.scrollTop=log.scrollHeight;
 let parsed=null, lastErr="";
 for(let i=0;i<2&&!parsed;i++){
   try{ parsed=await chatCall(history) }
   catch(e){ lastErr=(e&&(e.scope||e.message))||"err"; if(e&&e.status===429)break; await new Promise(r=>setTimeout(r,1500)) }
   if(mySeq!==chatSeq) return;
 }
 if(wait.parentNode)wait.remove();
 if(mySeq!==chatSeq) return;
 try{ const sb1=document.getElementById("chatStopBtn"); if(sb1) sb1.classList.remove("busy") }catch(e){}
 if(!parsed){
   log.appendChild(chatBubble("fix",lastErr==="user"?"وصلت للحد اليومي (٤٠ رسالة). جرب بكرة.":(lastErr==="global"?"الخدمة مشغولة دلوقتي. جرب بعد شوية.":"مقدرتش أرد برد كامل، فمش هسيبك من غير تصحيح. جرب تبعت تاني بعد لحظة.")));
   log.scrollTop=log.scrollHeight;
   chatBusy=false; if(sendBtn)sendBtn.disabled=false;
   return;
 }
 chatBump();
 chatMsgs.push({role:"user",content:text});
 chatMsgs.push({role:"assistant",content:parsed.reply});
 log.appendChild(chatBubble("ai",parsed.reply));
 log.appendChild(chatBubble("fix",chatFixText(parsed.fix),/^(سليم|سليمة|صح|صحيحة|تمام|مفيش غلط)/.test(String(parsed.fix||"").trim())?false:true));
 log.scrollTop=log.scrollHeight;
 try{speakText(parsed.reply,0.92)}catch(e){}
 if(chatCallMode){
   if(state.ttsOff){ if(!chatRec) startChatListen() }
   else { waitSpeechIdle(function(){ if(chatCallMode && !chatRec) startChatListen() }) }
 }
 chatBusy=false; if(sendBtn)sendBtn.disabled=false;
 const left=document.getElementById("chatLeft"); if(left)left.textContent=Math.max(0,CHAT_LIMIT-chatCount())+" رسالة متبقية النهارده";
}

/* ============ الإملاء ============ */
let dictLv="all", dictList=[], dictPos=0, dictDone=0, dictRight=0, dictCur="";
function dictBuild(){
 const src=(typeof lessons!=="undefined"?lessons:[]).filter(function(l){return dictLv==="all"||l.level===dictLv});
 const out=[];
 src.forEach(function(l){
   (l.phrases||[]).forEach(function(ph){
     const s=String(ph[3]||"").trim();
     const w=s.split(/\s+/).length;
     if(s && w>=3 && w<=14) out.push({s:s,ar:ph[1]||"",lv:l.level});
   });
 });
 dictList=out; dictPos=0; dictCur="";
}
function dictLevel(lv){
 dictLv=lv;
 document.querySelectorAll("#dictLevels .chip").forEach(function(b){b.classList.toggle("on",b.dataset.lv===lv)});
 dictBuild(); dictShow();
}
function dictShow(){
 const idxEl=document.getElementById("dictIdx"), st=document.getElementById("dictStats");
 if(idxEl)idxEl.textContent=dictList.length?String(dictPos+1):"0";
 if(st)st.textContent="صح "+dictRight+" من "+dictDone;
 const r=document.getElementById("dictResult"); if(r)r.innerHTML="";
 const inp=document.getElementById("dictInput"); if(inp)inp.value="";
 if(!dictList.length){if(r)r.innerHTML='<div class="dsum">مفيش جمل في المستوى ده.</div>';return}
 dictCur=dictList[dictPos].s;
}
function dictPlay(){ if(!dictCur) return; setSlowBtn(false); speakText(dictCur) }
function setSlowBtn(on){
  try{ const b=document.getElementById("dictSlowBtn"); if(b) b.setAttribute("aria-pressed", on?"true":"false") }catch(e){}
}
function dictSlow(){
  if(!dictCur){ try{toast("مفيش جملة جاهزة")}catch(e){} return }
  setSlowBtn(true);
  speakText(dictCur, 0.65).then(function(ok){ if(!ok) setSlowBtn(false) });
  clearTimeout(window.__slowT);
  window.__slowT=setTimeout(function(){ setSlowBtn(false) }, 7000);
}
function dictReveal(){const r=document.getElementById("dictResult");if(r&&dictCur)r.innerHTML='<div class="dright"><span>الجملة الصح:</span><div class="dsent" dir="ltr">'+esc(dictCur)+'</div></div>'}
function dictNorm(w){return String(w||"").toLowerCase().replace(/[^a-z0-9']/g,"")}
function dictCheck(){
 const inp=document.getElementById("dictInput"); if(!inp||!dictCur)return;
 const typed=String(inp.value||"").trim();
 if(!typed){toast("اكتب الجملة الأول، أو دوس «اسمع الجملة» تاني.");return}
 const a=typed.split(/\s+/).filter(Boolean), b=dictCur.split(/\s+/).filter(Boolean);
 const n=Math.max(a.length,b.length);
 let right=0, html='<div class="dwords" dir="ltr">';
 for(let i=0;i<n;i++){
   const x=a[i]||"", y=b[i]||"";
   if(!x){html+='<span class="dw miss">'+esc(y)+'</span>';continue}
   if(dictNorm(x)===dictNorm(y)){right++;html+='<span class="dw ok">'+esc(x)+'</span>'}
   else{html+='<span class="dw bad">'+esc(x)+'</span>'}
 }
 html+='</div>';
 const pct=Math.round(right/b.length*100);
 dictDone++; if(pct>=80)dictRight++;
 const r=document.getElementById("dictResult");
 r.innerHTML=html+'<div class="dsum">'+pct+'% صح ('+right+' من '+b.length+' كلمة). '+(pct>=80?"ممتاز <svg class=ic><use href=#i-clap></use></svg>":"اسمعها تاني وجرب.")+'</div><div class="dright"><span>الجملة الصح:</span><div class="dsent" dir="ltr">'+esc(dictCur)+'</div></div>';
 const st=document.getElementById("dictStats"); if(st)st.textContent=dictRight+" / "+dictDone;
 try{state.dictDone=(state.dictDone||0)+1; if(pct>=80)state.dictRight=(state.dictRight||0)+1; save()}catch(e){}
}
function dictNext(){
 if(!dictList.length)return;
 dictPos=(dictPos+1)%dictList.length;
 dictShow();
 setTimeout(dictPlay,300);
}


/* ============ ألعاب الكلمات ============ */
let gameMode="scramble", gameScoreVal=0, gWord=null, gTyped=[], gTiles=[], gSel=null;
function gamePick(m){
 gameMode=m;
 document.querySelectorAll("#gameTabs .chip").forEach(function(b){b.classList.toggle("on",b.dataset.g===m)});
 gameScoreVal=0; const sc=document.getElementById("gameScore"); if(sc)sc.textContent="0";
 gameNew();
}
function gPool(){
 const src=(typeof words!=="undefined"?words:[]).filter(function(w){return w&&w[0]&&w[1]});
 return src.length?src:[["Hello","مرحبا"]];
}
function gameNew(){ if(gameMode==="scramble")gScramble(); else if(gameMode==="match")gMatch(); else if(gameMode==="listen")gListen(); else if(gameMode==="speed")gSpeed(); else if(gameMode==="spell")gSpell(); else if(gameMode==="memory")gMemory(); else gScramble(); }
function gPickWord(){
 const pool=gPool().filter(function(w){const ww=String(w[0]).replace(/[^A-Za-z]/g,"");return ww.length>=4&&ww.length<=10});
 const p=pool.length?pool:gPool();
 return p[Math.floor(Math.random()*p.length)];
}
function gScramble(){
 const w=gPickWord();
 const clean=String(w[0]).replace(/[^A-Za-z]/g,"");
 gWord={en:clean,ar:w[1]||""}; gTyped=[];
 const letters=clean.split("");
 const shuffled=letters.slice().sort(function(){return Math.random()-0.5});
 const area=document.getElementById("gameArea");
 area.innerHTML='<div class="ghint">المعنى: '+esc(gWord.ar)+'</div>'+
  '<div class="gslot">'+letters.map(function(_,i){return '<div class="gbox" data-slot="'+i+'"></div>'}).join("")+'</div>'+
  '<div class="grow" id="gLetters">'+shuffled.map(function(ch,i){return '<button class="glet" data-ch="'+esc(ch)+'" onclick="gTap(this)">'+esc(ch)+'</button>'}).join("")+'</div>'+
  '<div class="gmsg" id="gMsg">دوس الحروف بالترتيب.</div>'+
  '<div style="text-align:center;margin-top:12px"><button class="btn soft" onclick="gScramble()">كلمة تانية</button></div>';
}
function gTap(btn){
 if(!gWord)return;
 const ch=btn.dataset.ch; btn.classList.add("used");
 gTyped.push(ch);
 const slots=document.querySelectorAll("#gameArea .gbox");
 slots.forEach(function(b,i){b.textContent=gTyped[i]||""});
 if(gTyped.length>=gWord.en.length)gCheck();
}
function gCheck(){
 const got=gTyped.join("");
 const msg=document.getElementById("gMsg");
 if(got.toLowerCase()===gWord.en.toLowerCase()){
   gameScoreVal++; document.getElementById("gameScore").textContent=String(gameScoreVal);
   if(msg){msg.innerHTML='<b style="color:#8ff0bb">صح ✓ '+esc(gWord.en)+'</b>';}
   setTimeout(gScramble,1100);
 }else{
   if(msg){msg.innerHTML='<b style="color:#ff9fb0">مش دقيق. جرّب تاني.</b>';}
   setTimeout(function(){ if(gWord)gScramble() },1200);
 }
}
function gMatch(){
 const pool=gPool().slice();
 const picks=[];
 while(picks.length<4&&pool.length){picks.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}
 gTiles=[];
 picks.forEach(function(w,i){
   gTiles.push({id:i,type:"en",txt:String(w[0])});
   gTiles.push({id:i,type:"ar",txt:String(w[1])});
 });
 gTiles.sort(function(){return Math.random()-0.5});
 gSel=null;
 const area=document.getElementById("gameArea");
 area.innerHTML='<div class="ghint">وصّل كل كلمة إنجليزي بمعناها العربي.</div>'+
  '<div class="grow" id="gTiles">'+gTiles.map(function(t,i){return '<button class="gtile" data-i="'+i+'" onclick="gMatchTap(this)">'+esc(t.txt)+'</button>'}).join("")+'</div>'+
  '<div class="gmsg" id="gMsg"></div>';
}
function gMatchTap(btn){
 const i=Number(btn.dataset.i), t=gTiles[i];
 if(!gSel){gSel={i:i,t:t};btn.classList.add("sel");return}
 if(gSel.i===i){gSel=null;btn.classList.remove("sel");return}
 const a=gSel, b={i:i,t:t};
 if(a.t.id===b.t.id&&a.t.type!==b.t.type){
   gameScoreVal++; document.getElementById("gameScore").textContent=String(gameScoreVal);
   document.querySelectorAll('#gTiles .gtile[data-i="'+a.i+'"], #gTiles .gtile[data-i="'+b.i+'"]').forEach(function(x){x.classList.remove("sel");x.classList.add("done")});
   gSel=null;
   if(document.querySelectorAll("#gTiles .gtile.done").length>=8){
     const m=document.getElementById("gMsg"); if(m)m.innerHTML='<b style="color:#8ff0bb">خلصت الجولة ✓</b>';
     setTimeout(gMatch,900);
   }
 }else{
   btn.classList.add("wrong");
   document.querySelectorAll('#gTiles .gtile[data-i="'+a.i+'"]').forEach(function(x){x.classList.add("wrong")});
   const m=document.getElementById("gMsg"); if(m)m.innerHTML='مش مطابق، جرّب تاني.';
   setTimeout(function(){
     document.querySelectorAll("#gTiles .gtile").forEach(function(x){x.classList.remove("wrong","sel")});
     gSel=null;
   },600);
 }
}

/* ============ لوحة الإدارة ============ */
async function renderAdmin(){
 const box=document.getElementById("adminList"); if(!box)return;
 if(!isAdminUser()){box.innerHTML='<div class="panel"><p class="muted">الصفحة غير موجودة.</p></div>';return}
 box.innerHTML='<div class="panel"><p class="muted">بجيب البيانات…</p></div>';
 const c=(typeof sbClient==="function")?sbClient():null;
 if(!c){box.innerHTML='<div class="panel"><p class="muted">محتاج نت.</p></div>';return}
 const r=await c.from("admin_users").select("email,level,lessons_done,words_learned,points,streak,last_sign_in_at,created_at").order("last_sign_in_at",{ascending:false}).limit(200);
 if(r.error){box.innerHTML='<div class="panel"><p class="muted">مش قادر أجيب القايمة: '+esc(r.error.message)+'</p></div>';return}
 const rows=r.data||[];
 const fmt=function(d){if(!d)return "—";try{return new Date(d).toLocaleString("ar-EG")}catch(e){return d}};
 box.innerHTML='<div class="panel"><div class="goalrow"><span>عدد المستخدمين</span><b>'+rows.length+'</b></div>'+
  '<div style="overflow:auto;margin-top:10px"><table class="table"><tr><th>الإيميل</th><th>المستوى</th><th>دروس</th><th>كلمات</th><th>نقاط</th><th>آخر دخول</th></tr>'+
  rows.map(function(u){return '<tr><td dir="ltr" style="text-align:left">'+esc(u.email||"")+'</td><td>'+esc(u.level||"—")+'</td><td>'+(u.lessons_done||0)+'</td><td>'+(u.words_learned||0)+'</td><td>'+(u.points||0)+'</td><td style="font-size:11px">'+fmt(u.last_sign_in_at)+'</td></tr>'}).join("")+
  '</table></div><p class="mini" style="margin-top:10px">قراءة فقط. مفيش تعديل ولا حذف ولا وصول لكلمات السر.</p></div>';
 const nav=document.getElementById("navAdmin"); if(nav)nav.style.display="flex";
}

/* ============ الإحصائيات ============ */
function renderStats(){
 const total=lessons.length,done=state.done.length,pct=total?Math.round(done/total*100):0;
 const LVL=["A1","A2","B1","B2","C1","C2"];
 const lvStats=LVL.map(k=>{const arr=lessons.filter(l=>l.level===k),d=arr.filter(l=>state.done.includes(l.id)).length;return {k:k,n:arr.length,d:d,p:arr.length?Math.round(d/arr.length*100):0}});
 ["statLessons","pLessons"].forEach(x=>{const e=document.getElementById(x);if(e)e.textContent=done});
 ["statPoints","pPoints"].forEach(x=>{const e=document.getElementById(x);if(e)e.textContent=state.points});
 ["statWords","pWords"].forEach(x=>{const e=document.getElementById(x);if(e)e.textContent=state.words.length});
 const sp=document.getElementById("statPercent");if(sp)sp.textContent=pct+"%";
 const hp=document.getElementById("homePct");if(hp)hp.textContent=pct+"%";
 const hb=document.getElementById("homeBar");if(hb)hb.style.width=pct+"%";
 const pp=document.getElementById("pPercent");if(pp)pp.textContent=pct+"%";
 const st=document.getElementById("streak");if(st)st.textContent=state.done.length?1:0;
 const sw=document.getElementById("savedWords");if(sw)sw.textContent=state.words.length;
 const lp=document.getElementById("levelProgress");
 if(lp)lp.innerHTML=lvStats.map((s,i)=>`<div class="progressline" style="${i?"margin-top:14px":""}"><span>${s.k} (${s.d}/${s.n})</span><b>${s.p}%</b></div><div class="bar"><i style="transform:scaleX(${(Number(s.p)||0)/100})"></i></div>`).join("");
 const hl=document.getElementById("homeLevel");if(hl)hl.textContent=done+" من "+total+" درس مكتمل";
 const pb=document.getElementById("placeBanner");
 if(pb)pb.innerHTML=state.placed?"":'<div class="banner"><span style="font-size:19px"><svg class=ic><use href=#i-target></use></svg></span><div><b>ابدأ من مستواك</b><br>امتحان ١٨ سؤال بيقولك تبدأ من A1 ولا C1.</div><button class="btn soft" style="margin-right:auto" onclick="openPage(\'placement\')">حدد مستواك</button></div>';
}
function setAuraVoice(id){
  state.voice=id; save();
  try{ localStorage.setItem("emaVoice",id) }catch(e){}
  renderSettings();
  toast("الصوت اتغير ✓");
  __previewVoice=id;
  speakText("Hello! I am your English teacher. Let us practise together.").then(function(){ setTimeout(function(){ __previewVoice=null },300) });
}
function previewVoice(id){
  try{
    __previewVoice=id;
    speakText("Hello! I am your English teacher. Let us practise together.").then(function(){ setTimeout(function(){ __previewVoice=null },300) });
  }catch(e){ __previewVoice=null }
}
function voiceStatusHtml(){
  const dead=!!(window.__ttsDeadUntil && Date.now()<window.__ttsDeadUntil);
  return dead
    ? '<div class="feedback warning" style="margin-top:10px">الصوت السحابي مقفول دلوقتي (الكوتة خلصت، بترجع ١٠ الصبح). اللي بتسمعه دلوقتي صوت الجهاز، ولما ترجع بترجع لوحدها.</div>'
    : '<div class="feedback success" style="margin-top:10px">الصوت السحابي شغال — المعاينة بتشتغل بالصوت الحقيقي.</div>';
}
function renderSettings(){
  const box=document.getElementById("settingsBox"); if(!box) return;
  var cur=(state.voice||"mutawali"); if(VOICE_ALIAS[cur]) cur=VOICE_ALIAS[cur];
  box.innerHTML='<div class="panel"><div class="head" style="margin-top:0"><h2>صوت المدرّس</h2><span class="mini">اسمع قبل ما تختار</span></div>'+
   AURA_VOICES.map(function(v){
     return '<div style="display:flex;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)">'+
      '<button class="iconbtn" onclick="previewVoice(&quot;'+v.id+'&quot;)" style="flex:none" title="اسمع الصوت"><svg class=ic><use href=#i-speaker></use></svg></button>'+
      '<div style="flex:1"><b style="display:block;font-size:14px">'+v.name+'</b><span class="muted mini">'+v.desc+'</span></div>'+
      (cur===v.id?'<span class="badge" style="flex:none">مختار ✓</span>':'<button class="btn soft" style="flex:none" onclick="setAuraVoice(&quot;'+v.id+'&quot;)">اختار</button>')+
     '</div>';
   }).join('')+
   '<p class="muted mini" style="margin-top:12px">اختيارك بيتحفظ على حسابك وعلى الجهاز، وبيتطبق على المدرس والنطق والدروس والإملاء والألعاب.</p>'+
   voiceStatusHtml()+'</div>'+
   '<div class="panel" style="margin-top:14px"><div class="head" style="margin-top:0"><h2>إعدادات تانية</h2></div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn soft" onclick="openPage(&quot;account&quot;)">الحساب والمزامنة</button>'+
   '<button class="btn soft" onclick="openPage(&quot;stats&quot;)">إحصائياتي</button>'+
   '<button class="btn soft" onclick="openPage(&quot;support&quot;)">الدعم الفني</button></div></div>';
}

function renderWeek(){
 var box=document.getElementById("weekBox"); if(!box) return;
 var log=state.log||{}; var names=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
 var rows=[]; var max=1;
 for(var i=6;i>=0;i--){ var d=new Date(); d.setDate(d.getDate()-i);
   var k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
   var v=log[k]||0; if(v>max)max=v; rows.push({n:names[d.getDay()],v:v}); }
 var total=rows.reduce(function(s,r){return s+r.v},0);
 var bars=rows.map(function(r){
   var h=Math.round((r.v/max)*100);
   return '<div style="flex:1;text-align:center"><div style="height:110px;display:flex;align-items:flex-end;justify-content:center"><div style="width:70%;height:'+Math.max(4,h)+'%;background:linear-gradient(180deg,#7c8cff,#3b4bb3);border-radius:8px 8px 4px 4px;transition:height .5s"></div></div><div class="mini" style="margin-top:6px">'+r.n+'</div><div class="mini" style="font-weight:800">'+r.v+'</div></div>';
 }).join("");
 var best=0; for(var k2 in log){ if(log[k2]>best) best=log[k2]; }
 box.innerHTML='<div class="panel"><div class="head" style="margin-top:0"><h2>آخر ٧ أيام</h2><span class="mini">'+total+' نقطة</span></div><div style="display:flex;gap:6px;align-items:flex-end;margin-top:10px">'+bars+'</div><p class="muted mini" style="margin-top:12px">أحسن يوم ليك: '+best+' نقطة. الاستمرار أهم من الكمية.</p></div>'
 +'<div class="stats" style="margin-top:12px"><div class="stat"><div class="stat-icon"><svg class=ic><use href=#i-flame></use></svg></div><div><b>'+(state.streak||0)+'</b><small>أيام متتابعة</small></div></div>'
 +'<div class="stat"><div class="stat-icon"><svg class=ic><use href=#i-book></use></svg></div><div><b>'+(state.done||[]).length+'</b><small>دروس مكتملة</small></div></div>'
 +'<div class="stat"><div class="stat-icon"><svg class=ic><use href=#i-layers></use></svg></div><div><b>'+(state.myWords||[]).length+'</b><small>كلمات في قاموسك</small></div></div>'
 +'<div class="stat"><div class="stat-icon"><svg class=ic><use href=#i-star></use></svg></div><div><b>'+(state.points||0)+'</b><small>إجمالي النقاط</small></div></div></div>';
}

function renderProgress(){
 renderStats();
 let box=document.getElementById("completedList");
 box.innerHTML=state.done.length?state.done.map(id=>{const l=lessons.find(x=>x.id===id);return l?`<p>✓ ${l.title} <span class="lvl ${l.level}">${l.level}</span></p>`:""}).join(""):"لا توجد دروس مكتملة حتى الآن.";
}
function resetProgress(){
 if(confirm("هل تريد حذف كل تقدمك ونقاطك من هذا المتصفح؟")){
  state={done:[],points:0,words:[],daily:[],pron:{},tests:{}};save();renderProgress();toast("تمت إعادة ضبط التقدم");
 }
}

/* ============ المفردات ============ */
function renderWord(){
 document.getElementById("flashWord").textContent=words[wordIndex][0];
 const fw=document.getElementById("flashWord");if(fw){fw.style.cursor="pointer";fw.title="اضغط لتحفظ الكلمة في قاموسك";fw.onclick=function(){saveWord(words[wordIndex][0],words[wordIndex][1])}}
 document.getElementById("flashMeaning").textContent=words[wordIndex][1];
 document.getElementById("flashMeaning").style.display=flipped?"block":"none";
 document.querySelector("#flashcard small").textContent=flipped?"المعنى بالعربية":"اضغط على البطاقة لإظهار المعنى";
 document.getElementById("wordCount").textContent=(wordIndex+1)+" من "+words.length;
}
function flipCard(){flipped=!flipped;renderWord()}
function nextWord(){wordIndex=(wordIndex+1)%words.length;flipped=false;renderWord()}
function prevWord(){wordIndex=(wordIndex-1+words.length)%words.length;flipped=false;renderWord()}
function speakWord(){speakText(words[wordIndex][0])}
function markWord(){
 if(!state.words.includes(wordIndex)){state.words.push(wordIndex);state.points+=2;save();toast("تمت مراجعة الكلمة +2 نقطة")}
 else toast("راجعت هذه الكلمة من قبل");
 nextWord();
}

/* ============ القواعد ============ */
function renderGrammar(){
 const box=document.getElementById("grammarContent");
 box.innerHTML=grammarTopics.map((g,i)=>`<details ${i===0?"open":""} style="padding:13px 0;border-bottom:1px solid var(--line)"><summary style="font-weight:bold;cursor:pointer">${i+1}. ${g[0]} <span class="lvl ${g[4]}">${g[4]}</span></summary><p>${g[1]}</p><div class="exercise"><b>أمثلة:</b><p dir="ltr" style="text-align:left">${g[2]}</p><small class="muted">${g[3]}</small></div></details>`).join("")+`<h3 style="margin-top:18px">اختبر قاعدة am / is / are</h3><p>They ___ my friends.</p><button class="option" onclick="grammarCheck(this,false)">am</button><button class="option" onclick="grammarCheck(this,false)">is</button><button class="option" onclick="grammarCheck(this,true)">are</button><div id="grammarFeedback"></div>`;
}
function grammarCheck(btn,ok){
 document.querySelectorAll("#grammarContent .option").forEach(x=>x.classList.remove("good","bad"));
 btn.classList.add(ok?"good":"bad");
 document.getElementById("grammarFeedback").innerHTML=`<div class="feedback ${ok?"success":"warning"}">${ok?"إجابة صحيحة! نستخدم are مع They.":"حاول مرة أخرى. تذكر: They are."}</div>`;
}

/* ============ الاستماع ============ */
function renderListening(){
 document.getElementById("listeningBox").innerHTML=listening.map((l,i)=>`<div class="panel" style="${i?"margin-top:14px":""}"><span class="badge">${l.level} • استماع</span><h2>${l.title}</h2><p class="muted">${l.sub}</p><div class="exercise"><p>اضغط للاستماع إلى الحوار:</p><button class="btn" onclick="speakText(listening[${i}].text)">▶ تشغيل الحوار</button><button class="btn soft" onclick="toggleScript(${i})">إظهار النص</button><div id="script${i}" style="display:none;margin-top:12px;direction:ltr;text-align:left;font-size:17px;line-height:2">${l.text}</div></div><h3>سؤال الفهم</h3><p dir="ltr" style="text-align:left;font-weight:bold">${l.q}</p>${l.options.map((o,j)=>`<button class="option" onclick="listenAnswer(this,${i},${j===l.answer})">${o}</button>`).join("")}<div id="lfeed${i}"></div></div>`).join("");
}
function toggleScript(i){const e=document.getElementById("script"+i);e.style.display=e.style.display==="none"?"block":"none"}
function listenAnswer(btn,i,ok){
 document.querySelectorAll(`#listeningBox .panel:nth-child(${i+1}) .option`).forEach(x=>x.classList.remove("good","bad"));
 btn.classList.add(ok?"good":"bad");
 document.getElementById("lfeed"+i).innerHTML=`<div class="feedback ${ok?"success":"warning"}">${ok?"ممتاز! "+listening[i].why:"ليست هذه الإجابة. استمع مرة أخرى، وممكن تفتح النص بعد المحاولة."}</div>`;
}

/* ============ القراءة ============ */
function renderReading(idx){
 readingIndex=idx;
 const tabs=document.getElementById("readingTabs");
 tabs.innerHTML=readings.map((r,i)=>`<button class="${i===idx?"on":""}" onclick="renderReading(${i})">${r.level} • ${r.title}</button>`).join("");
 const r=readings[idx];
 document.getElementById("readingBox").innerHTML=`<div class="reading"><span class="badge">${r.level} • ${r.title}</span><h2>${r.title}</h2><div class="english-text">${r.text}</div><hr><p><b>المعنى بالعربية:</b> ${r.ar}</p><button class="btn soft" style="margin-top:8px" onclick="speakText(readings[${idx}].text)"><svg class=ic><use href=#i-speaker></use></svg> اسمع النص</button></div><div class="panel" style="margin-top:14px"><h3>اختبر فهمك</h3>${r.qs.map((q,i)=>`<div style="margin:12px 0"><b dir="ltr" style="display:block;text-align:left">${q[0]}</b>${q[1].map((o,j)=>`<button class="option" onclick="readingAnswer(this,${i},${j===q[2]})">${o}</button>`).join("")}<div id="rfeed${i}"></div></div>`).join("")}</div>`;
}
function readingAnswer(btn,i,ok){
 const box=btn.closest("div");
 box.querySelectorAll(".option").forEach(x=>x.classList.remove("good","bad"));
 btn.classList.add(ok?"good":"bad");
 document.getElementById("rfeed"+i).innerHTML=`<small style="color:${ok?"#159b70":"#d85c6b"}">${ok?"إجابة صحيحة":"راجع النص وحاول مرة أخرى"}</small>`;
}

/* ============ الكتابة ============ */
function renderWriting(idx){
 writingIndex=idx;
 document.getElementById("writingTabs").innerHTML=writings.map((w,i)=>`<button class="${i===idx?"on":""}" onclick="renderWriting(${i})">${w.level} • ${w.title}</button>`).join("");
 const w=writings[idx];
 document.getElementById("writingBox").innerHTML=`<span class="badge">تدريب ${w.level}</span><h2>${w.title}</h2><p>${w.task}</p><textarea class="field" id="writingInput" placeholder="${w.ph}"></textarea><div class="toolbar" style="justify-content:flex-start"><button class="btn" onclick="reviewWriting()">راجع كتابتي</button><button class="btn gray" onclick="document.getElementById('writingInput').value=''">مسح</button></div><div id="writingFeedback"></div><div class="exercise"><b>نموذج استرشادي:</b><p dir="ltr" style="text-align:left">${w.model}</p><small class="muted">لا تنسَ كتابة I بحرف كبير، ووضع نقطة في نهاية الجملة.</small></div>`;
}
function reviewWriting(){
 let t=document.getElementById("writingInput").value.trim(),fb=document.getElementById("writingFeedback");
 const w=writings[writingIndex];
 if(!t){fb.innerHTML='<div class="feedback warning">اكتب بعض الجمل أولًا حتى نراجعها.</div>';return}
 let sentences=t.split(/[.!?]+/).filter(x=>x.trim()).length,hasI=/\bI\b/.test(t),startsCap=/^[A-Z]/.test(t),hasPeriod=/[.!?]\s*$/.test(t);
 const wordsN=t.split(/\s+/).filter(Boolean).length;
 const past=/\b(was|were|went|saw|ate|did|visited|watched|bought|read|had|took|made|played|liked)\b/i.test(t);
 let notes=[];
 if(sentences<w.min)notes.push(`حاول كتابة ${w.min} جمل على الأقل.`);
 if(!hasI&&!w.needPast)notes.push("استخدم I عندما تتحدث عن نفسك.");
 if(!startsCap)notes.push("ابدأ الجملة بحرف كبير.");
 if(!hasPeriod)notes.push("ضع علامة ترقيم في نهاية الجمل.");
 if(w.needPast&&!past)notes.push("في تمرين الماضي استخدم أفعالًا في الماضي مثل went وvisited وate.");
 if(wordsN<15)notes.push("الجمل قصيرة جدًا — أضف تفاصيل: مع مين؟ فين؟ إمتى؟");
 if(!notes.length)notes.push("عمل جيد! راجع القواعد والإملاء وتأكد أن الجمل تعبر عنك.");
 fb.innerHTML=`<div class="feedback ${notes.length>1?"warning":"success"}"><b>مراجعة أولية:</b><ul>${notes.map(n=>`<li>${n}</li>`).join("")}</ul><small>عدد الجمل التقريبي: ${sentences} • عدد الكلمات: ${wordsN}. هذه مراجعة إرشادية وليست تصحيحًا لغويًا كاملًا.</small></div>`;
}

/* ============ التحدث ============ */
function renderSpeaking(){
 let qs=["What is your name?","Where are you from?","What do you do?","What do you like doing?"];
 document.getElementById("speakingPrompts").innerHTML=qs.map((q,i)=>`<div class="phrase"><b>${i+1}. ${q}</b><button class="btn soft" style="margin-right:8px;padding:5px 9px" onclick="speakText(this.dataset.s)" data-s="${q}"><svg class=ic><use href=#i-speaker></use></svg> اسمع السؤال</button><p class="muted" style="font-size:12px">أجب بجملة كاملة باللغة الإنجليزية.</p></div>`).join("");
}

/* ============ تدريب النطق (SpeechRecognition) ============ */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let activeRec=null,activeIndex=-1;
function micBlockedByHttp(){
 const h=location.hostname;
 return location.protocol!=="https:" && !(location.protocol==="http:"&&(h==="localhost"||h==="127.0.0.1"));
}
function renderPron(){
 const st=document.getElementById("micStatus");
 if(!SR){
  st.innerHTML='<div class="feedback warning">المتصفح ده مش بيدعم التعرّف على الكلام. افتح الموقع في <b>كروم</b> على الأندرويد أو الكمبيوتر، وهتلاقي زرار «سجّل» شغال. باقي الموقع شغال عادي.</div>';
 }else if(micBlockedByHttp()){
  st.innerHTML='<div class="feedback warning">تدريب النطق محتاج الموقع يفتح على <b>HTTPS</b> (أو localhost). على اللينك المنشور هتلاقيه شغال، لكن لو فتحت الملف من جهازك على http الكروم هيمنع المايك. تقدر تسمع الجمل وتنطقها بصوت عالي في الحالة دي.</div>';
 }else{
  st.innerHTML='<div class="feedback success">المتصفح بيدعم التعرّف على الكلام ✓ اضغط «<svg class=ic><use href=#i-mic></use></svg> سجّل» واسمح بالمايك أول مرة.</div>';
 }
 document.getElementById("pronList").innerHTML=pronSentences.map((p,i)=>`<div class="pron"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="lvl ${p.level}">${p.level}</span><span class="mini">${p.ar}</span></div><div class="target">${p.text}</div><div class="row"><button class="btn soft" onclick="speakText(this.dataset.s)" data-s="${p.text}"><svg class=ic><use href=#i-speaker></use></svg> اسمع</button><button class="btn" id="mic${i}" onclick="startRec(${i})" ${SR?"":"disabled"}><svg class=ic><use href=#i-mic></use></svg> سجّل</button><span class="score" id="score${i}"></span></div><div class="heard" id="heard${i}">—</div><div id="pfeed${i}"></div></div>`).join("");
}
function normWords(s){return (s||"").toLowerCase().replace(/[^a-z0-9' ]/g," ").replace(/\s+/g," ").trim().split(" ").filter(Boolean)}
function levRatio(a,b){
 a=a||"";b=b||"";
 if(!a.length&&!b.length)return 1;
 if(!a.length||!b.length)return 0;
 const m=a.length,n=b.length;let prev=new Array(n+1),cur=new Array(n+1);
 for(let j=0;j<=n;j++)prev[j]=j;
 for(let i=1;i<=m;i++){cur[0]=i;for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))}const t=prev;prev=cur;cur=t}
 return 1-prev[n]/Math.max(m,n);
}
function scoreSpeech(target,heard){
 const t=normWords(target),h=normWords(heard);
 if(!t.length)return{score:0,marks:[]};
 const marks=t.map(w=>{let hit=h.includes(w);if(!hit)hit=h.some(x=>levRatio(w,x)>=0.75);return{w:w,hit:hit}});
 const matched=marks.filter(m=>m.hit).length;
 const lev=levRatio(t.join(" "),h.join(" "));
 const score=Math.round(Math.min(1,(matched/t.length)*0.65+lev*0.35)*100);
 return{score:score,marks:marks};
}
function startRec(i){
 if(!SR)return;
 if(activeRec){try{activeRec.stop()}catch(e){}}
 const btn=document.getElementById("mic"+i),heardEl=document.getElementById("heard"+i),feed=document.getElementById("pfeed"+i),scoreEl=document.getElementById("score"+i);
 const rec=new SR();
 rec.lang="en-US";rec.interimResults=true;rec.maxAlternatives=1;rec.continuous=false;
 activeRec=rec;activeIndex=i;
 btn.classList.add("mic-on");btn.innerHTML="<svg class=ic><use href=#i-mic></use></svg> بسمعك...";
 heardEl.textContent="اتكلم دلوقتي...";
 feed.innerHTML="";
 rec.onresult=(e)=>{
  let interim="",final="";
  for(let k=e.resultIndex;k<e.results.length;k++){
   const r=e.results[k];
   if(r.isFinal)final+=r[0].transcript;else interim+=r[0].transcript;
  }
  heardEl.textContent=(final||interim);
  if(final){
   const res=scoreSpeech(pronSentences[i].text,final);
   scoreEl.textContent=res.score+"%";
   scoreEl.style.color=res.score>=85?"#159b70":res.score>=60?"#ed9b35":"#d85c6b";
   heardEl.innerHTML=res.marks.map(m=>`<span class="${m.hit?"word-ok":"word-miss"}">${m.w}</span>`).join(" ");
   const msg=res.score>=85?"نطقك قريب جدًا من الجملة <svg class=ic><use href=#i-clap></use></svg>":res.score>=60?"كويس! الكلمات المعلّمة بالأحمر محتاجة تدريب أكتر.":"حاول تاني، اسمع الجملة الأول وبعدين قولها ببطء.";
   feed.innerHTML=`<div class="feedback ${res.score>=60?"success":"warning"}">${msg} <b>(${res.score}%)</b></div>`;
   const best=state.pron[i]||0;
   if(res.score>best){state.pron[i]=res.score;state.points+=5;save();toast("أفضل نتيجة جديدة +5 نقاط")}
  }
 };
 rec.onerror=(e)=>{
  const map={"not-allowed":"المايك مقفول. افتح إعدادات الكروم واسمح بالمايك للموقع ده.","service-not-allowed":"الكروم رافض خدمة التعرّف على الكلام. تأكد إن الموقع على HTTPS.","no-speech":"مسمعتش صوت. اضغط سجّل واتكلم أقرب للمايك.","audio-capture":"مفيش مايك متاح على الجهاز.","network":"مشكلة شبكة — التعرّف على الكلام محتاج إنترنت.","aborted":"تم إيقاف التسجيل."};
  feed.innerHTML=`<div class="feedback warning">${map[e.error]||("حصل خطأ: "+e.error)}</div>`;
 };
 rec.onend=()=>{
  btn.classList.remove("mic-on");btn.innerHTML="<svg class=ic><use href=#i-mic></use></svg> سجّل";
  if(activeIndex===i){activeRec=null;activeIndex=-1}
 };
 try{rec.start()}catch(e){feed.innerHTML='<div class="feedback warning">مش قادر أبدأ التسجيل. جرّب تحدّث الصفحة أو تعيد فتحها.</div>'}
}

/* ============ الفيديوهات ============ */
function renderVideos(cat){
 videoCat=cat||"الكل";
 const cats=["الكل"].concat([...new Set(videos.map(v=>v.cat))]);
 document.getElementById("videoTabs").innerHTML=cats.map(c=>`<button class="${videoCat===c?"on":""}" onclick="renderVideos('${c}')">${c}</button>`).join("");
 const list=videos.map((v,i)=>({v:v,i:i})).filter(o=>videoCat==="الكل"||o.v.cat===videoCat);
 document.getElementById("videoGrid").innerHTML=list.map(o=>`<div class="video-card"><div class="frame" id="vframe-${o.i}"><img src="https://i.ytimg.com/vi/${o.v.id}/hqdefault.jpg" alt="${o.v.title}" loading="lazy" onerror="this.style.visibility='hidden'"><button class="play" onclick="playVideo(${o.i})" aria-label="تشغيل"><i>▶</i></button></div><div class="video-body"><h3 dir="ltr" style="text-align:left">${o.v.title}</h3><p dir="ltr" style="text-align:left">${o.v.ch}</p><div class="video-meta"><span class="lvl ${o.v.level}">${o.v.level}</span><span>${o.v.cat}</span><span>${o.v.note}</span></div></div></div>`).join("");
}
function playVideo(i){
 const v=videos[i];
 const f=document.getElementById("vframe-"+i);
 if(!f)return;
 f.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${v.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}

/* ============ البودكاست ============ */
function renderPodcasts(){
 const g=document.getElementById("podcastGrid"); if(!g)return;
 g.innerHTML=podcasts.map((p,i)=>`<div class="pod-card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h3 dir="ltr" style="text-align:left">${p.name}</h3><div class="pmeta"><span class="lvl ${p.level}">${p.level}</span><span>${p.ch}</span><span>${p.len}</span><span>${p.cad}</span></div></div></div><p>${p.note}</p><div class="pod-actions">${(p.eps||[]).map((e,j)=>`<button class="btn soft" onclick="playPodcast(${i},${j})">▶ ${e.t}</button>`).join("")}<a class="btn" href="${p.site}" target="_blank" rel="noopener">الموقع الرسمي ↗</a></div><div class="pod-frame" id="podf-${i}"></div></div>`).join("");
}
function playPodcast(i,j){
 const p=podcasts[i],e=(p.eps||[])[j],f=document.getElementById("podf-"+i);
 if(!e||!f)return;
 f.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${e.id}?autoplay=1&rel=0" title="${e.t}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}

/* ============ الاختبارات ============ */
function renderTests(level){
 testLevel=level||"A1";
 document.getElementById("testTabs").innerHTML=Object.keys(tests).map(k=>`<button class="${testLevel===k?"on":""}" onclick="renderTests('${k}')">اختبار ${k}</button>`).join("");
 const t=tests[testLevel];
 document.getElementById("testTitle").textContent=t.title;
 document.getElementById("testMeta").textContent=t.qs.length+" أسئلة • درجة من "+t.qs.length;
 answers={};submitted=false;
 document.getElementById("testBox").innerHTML=t.qs.map((q,i)=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)"><b>${i+1}. ${q[0]}</b>${q[1].map((o,j)=>`<button class="option" id="t${i}_${j}" onclick="pick(${i},${j})">${o}</button>`).join("")}<div id="tf${i}"></div></div>`).join("")+`<button class="btn" style="margin-top:15px" onclick="submitTest()">اعرض نتيجتي</button><div id="testResult"></div>`;
}
function pick(i,j){
 if(submitted)return;
 answers[i]=j;
 tests[testLevel].qs[i][1].forEach((_,k)=>document.getElementById(`t${i}_${k}`).classList.toggle("selected",k===j));
}
function submitTest(){
 const qs=tests[testLevel].qs;
 if(Object.keys(answers).length!==qs.length){toast("أجب عن جميع الأسئلة أولًا");return}
 submitted=true;let score=0;
 qs.forEach((q,i)=>{const ok=answers[i]===q[2];if(ok)score++;
  document.getElementById(`t${i}_${answers[i]}`).classList.add(ok?"good":"bad");
  document.getElementById(`tf${i}`).innerHTML=`<small style="color:${ok?"#159b70":"#d85c6b"}">${ok?"صحيح":"الإجابة الصحيحة: "+q[1][q[2]]}</small>`;});
 const pct=Math.round(score/qs.length*100);
 state.tests[testLevel]=Math.max(state.tests[testLevel]||0,pct);
 state.points+=score*5;save();
 document.getElementById("testResult").innerHTML=`<div class="feedback success"><b>نتيجتك: ${score} من ${qs.length} (${pct}%)</b><p>${pct>=80?"ممتاز! تقدر تنتقل للمستوى اللي بعده.":"بداية جيدة. راجع الدروس ثم أعد الاختبار — الهدف 80%."}</p></div>`;
}

/* ============ الخطة ============ */
function renderPlan(){
 if(typeof renderDailyPlan==="function"){renderDailyPlan();return}
 document.getElementById("dailyTasks").innerHTML=tasks.map((t,i)=>`<label style="display:flex;gap:10px;align-items:center;padding:13px 0;border-bottom:1px solid var(--line)"><input type="checkbox" ${state.daily.includes(i)?"checked":""} onchange="toggleTask(${i},this.checked)"><span>${t}</span></label>`).join("");
}
function toggleTask(i,on){
 if(on&&!state.daily.includes(i))state.daily.push(i);
 if(!on)state.daily=state.daily.filter(x=>x!==i);
 save();renderPlan();
}
function resetDaily(){state.daily=[];save();renderPlan()}

/* ============ PWA ============ */
let deferredPrompt=null;
function showInstall(){const b=document.getElementById("installBtn");if(b)b.style.display="inline-block"}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;showInstall()});
window.addEventListener("appinstalled",()=>{deferredPrompt=null;const b=document.getElementById("installBtn");if(b)b.style.display="none";toast("تم تثبيت التطبيق")});
async function doInstall(){
 if(!deferredPrompt){toast("من قائمة كروم ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»");openPage("about");return}
 try{deferredPrompt.prompt();await deferredPrompt.userChoice}catch(e){}
 deferredPrompt=null;const b=document.getElementById("installBtn");if(b)b.style.display="none";
}
document.getElementById("installBtn").addEventListener("click",doInstall);
document.getElementById("installBtn2").addEventListener("click",doInstall);
if("serviceWorker" in navigator){
 window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})});
window.addEventListener("load",function(){ setTimeout(function(){ try{ var last=localStorage.getItem("emaLastPage"); if(!last||last==="home") return; if(document.body.classList.contains("gated")) return; if(!document.getElementById(last)) return; if(last==="admin"&&typeof isAdminUser==="function"&&!isAdminUser()) return; openPage(last,true); }catch(e){} }, 1200); });
}

/* ============ زر الرجوع ============ */
function updateBackBar(){const bar=document.getElementById("backBar");if(bar)bar.classList.toggle("on",navCur!=="home")}
function goBack(){try{history.back()}catch(e){}}
try{history.replaceState({pg:navCur},"")}catch(e){}
window.addEventListener("popstate",function(e){
 const pg=(e&&e.state&&e.state.pg)||"home";
 openPage(pg,true);
});
updateBackBar();

/* ============ بدء التشغيل ============ */
renderLessons();renderStats();renderWord();renderGrammar();renderSpeaking();renderPlan();
function __bootExtra(){ try{ renderListening();renderReading(0);renderWriting(0);renderVideos("الكل");renderTests("A1");renderPron(); }catch(e){} }
/* extra data loads on demand */
if(micBlockedByHttp()&&SR){/* note only */}

/* ============ القاموس الشخصي ============ */
function dictLookup(w) {
  const k = String(w || "").toLowerCase().replace(/[^a-z'-]/g, "");
  if (!k) return "";
  const hit = words.find(function (x) { return String(x[0]).toLowerCase() === k; });
  return hit ? hit[1] : "";
}
function myWordList() { if (!Array.isArray(state.myWords)) state.myWords = []; return state.myWords; }
function saveWord(en, ar) {
  en = String(en || "").trim();
  if (!en) return;
  const list = myWordList();
  if (list.some(function (w) { return w.en.toLowerCase() === en.toLowerCase(); })) { toast("الكلمة محفوظة عندك بالفعل"); return; }
  list.push({ en: en, ar: ar || dictLookup(en) || "", at: todayStr() });
  save(); renderMyDict();
  toast("اتحفظت في قاموسك: " + en);
}
function removeWord(en) {
  state.myWords = myWordList().filter(function (w) { return w.en !== en; });
  save(); renderMyDict();
}
function tapWord(el) { saveWord(el.dataset.w); }
function wrapWords(s) {
  return String(s).split(/\s+/).map(function (w) {
    const clean = w.replace(/[^A-Za-z'-]/g, "");
    if (!clean) return w;
    return '<span class="w" data-w="' + clean.replace(/"/g, "&quot;") + '" onclick="tapWord(this)">' + w + "</span>";
  }).join(" ");
}
function manualAddWord() {
  const en = (document.getElementById("mwEn").value || "").trim();
  const ar = (document.getElementById("mwAr").value || "").trim();
  if (!en) { toast("اكتب الكلمة الأول"); return; }
  saveWord(en, ar);
  document.getElementById("mwEn").value = ""; document.getElementById("mwAr").value = "";
}
function renderMyDict() {
  const box = document.getElementById("myDictBox");
  if (!box) return;
  const list = myWordList();
  let html = list.length
    ? '<div class="panel"><div class="goalrow" style="margin-bottom:8px"><b>' + list.length + ' كلمة في قاموسك</b><span class="mini">اضغط <svg class=ic><use href=#i-speaker></use></svg> تسمع النطق</span></div>' +
      list.slice().reverse().map(function (w) {
        return '<div class="goalrow" style="padding:10px 0;border-bottom:1px solid #ffffff14"><div><b dir="ltr" style="display:block;text-align:left">' + esc(w.en) + '</b><span class="mini">' + (w.ar ? esc(w.ar) : "لسه من غير معنى") + "</span></div>" +
          '<div style="display:flex;gap:6px"><button class="btn soft" style="padding:5px 9px;font-size:11px" onclick="speakText(this.dataset.s)" data-s="' + esc(w.en) + '"><svg class=ic><use href=#i-speaker></use></svg></button>' +
          '<button class="btn gray" style="padding:5px 9px;font-size:11px" onclick="removeWord(this.dataset.w)" data-w="' + esc(w.en) + '">حذف</button></div></div>';
      }).join("") + "</div>"
    : '<div class="panel"><p class="muted">لسه مفيش كلمات. افتح أي درس واضغط على أي كلمة إنجليزية في العبارات، أو استخدم البطاقة في صفحة المفردات.</p><button class="btn" onclick="openPage(\'lessons\')">افتح مكتبة الدروس</button></div>';
  html += '<div class="panel" style="margin-top:14px"><h3>أضف كلمة بنفسك</h3><p class="muted" style="font-size:12px">مناسبة لو سمعت كلمة بره التطبيق وعايز تحفظها بمعناها.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="mwEn" dir="ltr" placeholder="English word" style="flex:1;min-width:120px"><input class="field" id="mwAr" placeholder="المعنى بالعربي" style="flex:1;min-width:120px"><button class="btn" onclick="manualAddWord()">أضف</button></div></div>';
  box.innerHTML = html;
}

/* ============ خطة ١٥ دقيقة ============ */
function buildDailyPlan() {
  const lv = state.placed || "A1";
  const due = (typeof srsDueList === "function") ? srsDueList().length : 0;
  const out = [];
  out.push({ m: 4, txt: "درس جديد من مستوى " + lv, act: "openPage('lessons');setLessonLevel('" + lv + "')", ico: "<svg class=ic><use href=#i-bookopen></use></svg>" });
  out.push(due
    ? { m: 4, txt: "مراجعة " + Math.min(due, 10) + " كلمة مستحقة عليك", act: "openPage('review')", ico: "<svg class=ic><use href=#i-loop></use></svg>" }
    : { m: 4, txt: "احفظ ٥ كلمات جديدة من البطاقات", act: "openPage('vocab')", ico: "<svg class=ic><use href=#i-layers></use></svg>" });
  out.push({ m: 4, txt: "استماع: حلقة بودكاست أو فيديو واحد", act: "openPage('podcasts')", ico: "<svg class=ic><use href=#i-headphones></use></svg>" });
  out.push({ m: 3, txt: "اختبار سريع ١٠ أسئلة", act: "openPage('tests')", ico: "<svg class=ic><use href=#i-trophy></use></svg>" });
  return out;
}
function renderDailyPlan() {
  const box = document.getElementById("planTasks");
  if (!box) return;
  const plan = buildDailyPlan();
  const total = plan.reduce(function (a, x) { return a + x.m; }, 0);
  box.innerHTML = plan.map(function (t, i) {
    const done = state.daily.includes(i);
    return '<div class="goalrow" style="padding:12px 0;border-bottom:1px solid #ffffff14;gap:10px;align-items:center">' +
      '<label style="display:flex;gap:10px;align-items:center;flex:1"><input type="checkbox" ' + (done ? "checked" : "") + ' onchange="toggleTask(' + i + ',this.checked)"><span>' + t.ico + " " + t.txt + "</span></label>" +
      '<span class="mini" style="white-space:nowrap">' + t.m + ' د</span><button class="btn soft" style="padding:6px 10px;font-size:11px" onclick="' + t.act + '">ابدأ</button></div>';
  }).join("");
  const p = Math.round(state.daily.length / plan.length * 100);
  document.getElementById("planPct").textContent = p + "%";
  document.getElementById("planBar").style.width = p + "%";
  const tb = document.getElementById("planTotal");
  if (tb) tb.textContent = total + " دقيقة على قد مستواك";
}

/* ============ أخبار متدرجة ============ */
let newsCur=-1,workTabCur="emails",glossCur="marketing",pbCur=0;
function renderNews(){
 const box=document.getElementById("newsBox"); if(!box)return;
 if(newsCur>=0){const a=news[newsCur];
  const qs=a.qs.map((q,qi)=>`<div class="exercise" style="margin-top:10px"><b style="font-size:13px">${qi+1}. ${q[0]}</b><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${q[1].map((o,oi)=>`<button class="btn soft" style="text-align:right;justify-content:flex-start" onclick="newsAns(this,${oi===q[2]})">${o}</button>`).join("")}</div></div>`).join("");
  const gl=a.gloss.map(g=>`<div style="display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)"><b dir="ltr" style="min-width:120px">${g[0]}</b><span class="muted">${g[1]}</span></div>`).join("");
  box.innerHTML=`<button class="btn soft" onclick="newsCur=-1;renderNews()" style="margin-bottom:12px">→ كل المقالات</button>
   <div class="panel"><span class="badge">${a.level} • ${a.topic}</span><h2 style="margin:8px 0">${a.title}</h2>
   <p class="muted" style="font-size:12px">اضغط أي كلمة صعبة في القاموس تحت، واسمع المقال الأول قبل ما تقرأ.</p>
   <button class="btn soft" onclick="speakText(${JSON.stringify(a.text)})" style="margin:10px 0"><svg class=ic><use href=#i-speaker></use></svg> اسمع المقال</button>
   <p dir="ltr" style="line-height:2.1;font-size:15px;text-align:left">${a.text}</p>
   <h3 style="margin-top:18px">كلمات مهمة</h3><div>${gl}</div>
   <h3 style="margin-top:18px">أسئلة الفهم</h3>${qs}</div>`;
  return;
 }
 box.innerHTML=news.map((a,i)=>`<button class="hubrow" onclick="newsCur=${i};renderNews()" style="margin-bottom:10px"><span class="hubico">${"<svg class=ic><use href=#i-news></use></svg>"}</span><span class="hubtxt"><b>${a.title}</b><small>${a.level} • ${a.topic} • ${a.text.split(" ").length} كلمة</small></span><span class="hubarrow">‹</span></button>`).join("");
}
function newsAns(btn,ok){btn.style.background=ok?"rgba(34,197,94,.18)":"rgba(239,68,68,.16)";btn.style.borderColor=ok?"#22c55e":"#ef4444";toast(ok?"صح ✓":"مش الإجابة الصح — جرّب تاني")}

/* ============ الإنجليزية للشغل ============ */
function renderWork(){const box=document.getElementById("workBox");if(!box)return;
 document.querySelectorAll("#workTabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===workTabCur));
 if(workTabCur==="emails"){
  box.innerHTML=workKit.emails.map(e=>`<div class="panel" style="margin-bottom:12px"><div class="head" style="margin-top:0"><h2 style="font-size:15px">${e.name}</h2><span class="mini" dir="ltr">${e.subject}</span></div>
   <pre dir="ltr" style="white-space:pre-wrap;font-family:inherit;font-size:13.5px;line-height:1.9;text-align:left;margin:6px 0 12px;color:var(--txt)">${e.body}</pre>
   <button class="btn soft" onclick="speakText(${JSON.stringify(e.body)})"><svg class=ic><use href=#i-speaker></use></svg> اسمعه</button>
   <button class="btn soft" style="margin-left:8px" onclick="copyText(${JSON.stringify(e.body)})"><svg class=ic><use href=#i-list></use></svg> انسخه</button></div>`).join("");
 }else if(workTabCur==="phrases"){
  box.innerHTML=workKit.phrases.map(g=>`<div class="panel" style="margin-bottom:12px"><div class="head" style="margin-top:0"><h2 style="font-size:15px">${g.group}</h2><span class="mini">${g.items.length} عبارة</span></div>
   ${g.items.map(p=>`<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line)"><button class="iconbtn" onclick="speakText(${JSON.stringify(p[0])})" style="flex:none"><svg class=ic><use href=#i-speaker></use></svg></button><div><b dir="ltr" style="display:block;text-align:left;font-size:13.5px">${p[0]}</b><span class="muted" style="font-size:12.5px">${p[1]}</span></div></div>`).join("")}</div>`).join("");
 }else{
  box.innerHTML=workKit.interview.map(q=>`<div class="panel" style="margin-bottom:12px"><h3 style="margin:0 0 8px;font-size:14px">${q[0]}</h3><p dir="ltr" style="text-align:left;line-height:2;font-size:13.5px;margin:0 0 10px">${q[1]}</p><button class="btn soft" onclick="speakText(${JSON.stringify(q[1])})"><svg class=ic><use href=#i-speaker></use></svg> اسمع الإجابة النموذجية</button></div>`).join("");
 }
}
function workTab(t){workTabCur=t;renderWork()}
function copyText(t){try{navigator.clipboard.writeText(t);toast("اتنسخ ✓")}catch(e){toast("مش قادر أنسخ — حدد النص وانسخه")}}

/* ============ المصطلحات ============ */
function renderGlossary(){const box=document.getElementById("glossaryBox");if(!box)return;
 document.querySelectorAll("#glossTabs button").forEach(b=>b.classList.toggle("on",b.dataset.g===glossCur));
 const list=glossaries[glossCur]||[];
 box.innerHTML=`<input class="field" id="glossSearch" placeholder="دوّر على مصطلح بالإنجليزي أو بالعربي..." oninput="glossFilter(this.value)" style="margin-bottom:12px">
 <div id="glossList">${list.map((t,i)=>`<div class="panel gitem" data-s="${(t[0]+" "+t[1]+" "+t[2]).toLowerCase()}" style="margin-bottom:10px;padding:14px 16px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b dir="ltr" style="font-size:14.5px">${t[0]}</b><button class="iconbtn" onclick="speakText(${JSON.stringify(t[0])})" style="flex:none"><svg class=ic><use href=#i-speaker></use></svg></button></div><div style="color:var(--acc);font-size:13px;margin:3px 0 6px">${t[1]}</div><p class="muted" style="font-size:12.5px;line-height:1.9;margin:0 0 6px">${t[2]}</p><p dir="ltr" style="text-align:left;font-size:12.5px;color:var(--txt2);margin:0"><i>${t[3]}</i></p></div>`).join("")}</div>
 <p class="muted mini" style="text-align:center;margin-top:14px">${list.length} مصطلح في ${glossaryMeta[glossCur].name}</p>`;
}
function glossTab(k){glossCur=k;renderGlossary()}
function glossFilter(v){const q=(v||"").trim().toLowerCase();document.querySelectorAll(".gitem").forEach(el=>{el.style.display=!q||el.dataset.s.includes(q)?"":"none"})}

/* ============ عبارات السفر ============ */
function renderPhrasebook(){const box=document.getElementById("phraseBox");if(!box)return;
 const c=phrasebook[pbCur];
 box.innerHTML=phrasebook.map((p,i)=>`<button class="chip ${i===pbCur?"on":""}" onclick="pbCat(${i})">${p.icon} ${p.cat}</button>`).join("")+
 `<div class="panel" style="margin-top:14px"><div class="head" style="margin-top:0"><h2>${c.icon} ${c.cat}</h2><span class="mini">${c.items.length} عبارة</span></div>
 ${c.items.map(p=>`<div style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line)"><button class="iconbtn" onclick="speakText(${JSON.stringify(p[0])})" style="flex:none"><svg class=ic><use href=#i-speaker></use></svg></button><div><b dir="ltr" style="display:block;text-align:left;font-size:14px">${p[0]}</b><span class="muted" style="font-size:12.5px">${p[1]}</span></div></div>`).join("")}</div>
 <p class="muted mini" style="text-align:center;margin-top:14px">نزّلها معاك أوفلاين: افتح الصفحة مرة واحدة على النت وهتشتغل بعدها من غير إنترنت.</p>`;
}
function pbCat(i){pbCur=i;renderPhrasebook()}

/* ============ ألعاب إضافية ============ */
function gBest(mode, val){ try{ state.gameBest=state.gameBest||{}; if(!state.gameBest[mode]||val>state.gameBest[mode]){state.gameBest[mode]=val; save();} return state.gameBest[mode]; }catch(e){return val} }
function gScore(n){ gameScoreVal=(gameScoreVal||0)+n; const sc=document.getElementById("gameScore"); if(sc)sc.textContent=String(gameScoreVal); }
function gShuffle(a){ return a.slice().sort(function(){return Math.random()-0.5}) }
function gOpts(correct, key){ const pool=gPool().filter(function(w){return w[1]!==correct}); const pick=gShuffle(pool).slice(0,3).map(function(w){return w[1]});
 const all=gShuffle([correct].concat(pick)); return {all:all, ans:all.indexOf(correct)} }

function gListen(){
 const w=gPickWord(); const o=gOpts(w[1]||"", "ar");
 const area=document.getElementById("gameArea");
 area.innerHTML='<div class="ghint">اسمع الكلمة واختار معناها الصح.</div>'+
  '<div style="text-align:center;margin:10px 0"><button class="btn" onclick="speakText('+JSON.stringify(String(w[0]))+')"><svg class=ic><use href=#i-speaker></use></svg> اسمع</button></div>'+
  '<div class="grow" style="flex-direction:column">'+o.all.map(function(t,i){return '<button class="btn soft" style="width:100%;margin:4px 0" onclick="gListenAns(this,'+(i===o.ans)+','+JSON.stringify(String(w[0]))+')">'+esc(t)+'</button>'}).join("")+'</div>'+
  '<div class="gmsg" id="gMsg">دوس «اسمع» الأول.</div>'+
  '<div style="text-align:center;margin-top:12px"><button class="btn soft" onclick="gListen()">كلمة تانية</button></div>';
 setTimeout(function(){ try{speakText(String(w[0]))}catch(e){} },300);
}
function gListenAns(btn, ok, word){
 document.querySelectorAll("#gameArea .btn").forEach(function(b){b.disabled=true});
 if(ok){ btn.style.borderColor="#22c55e"; gScore(1); document.getElementById("gMsg").textContent="صح ✓ — كلمة "+word; setTimeout(gListen,700); }
 else { btn.style.borderColor="#ef4444"; document.getElementById("gMsg").textContent="مش صح، حاول تسمعها تاني."; setTimeout(function(){document.querySelectorAll("#gameArea .btn").forEach(function(b){b.disabled=false})},600); }
}

let speedTimer=null, speedLeft=60;
function gSpeed(){
 const area=document.getElementById("gameArea");
 clearInterval(speedTimer); speedLeft=60; gameScoreVal=0; const sc=document.getElementById("gameScore"); if(sc)sc.textContent="0";
 area.innerHTML='<div class="ghint">٦٠ ثانية — اختار الترجمة الصح أسرع ما تقدر.</div>'+
  '<div class="goalrow"><span>الوقت</span><b id="spTime">60</b></div>'+
  '<div id="spBox"></div>';
 const step=function(){
  const w=gPickWord(); const o=gOpts(w[1]||"", "ar");
  const box=document.getElementById("spBox"); if(!box)return;
  box.innerHTML='<div style="text-align:center;font-size:22px;font-weight:800;margin:8px 0 12px" dir="ltr">'+esc(String(w[0]))+'</div>'+
   o.all.map(function(t,i){return '<button class="btn soft" style="width:100%;margin:4px 0" onclick="gSpeedAns(this,'+(i===o.ans)+')">'+esc(t)+'</button>'}).join("");
 };
 step();
 speedTimer=setInterval(function(){ speedLeft--; const t=document.getElementById("spTime"); if(t)t.textContent=String(speedLeft);
  if(speedLeft<=0){ clearInterval(speedTimer); const best=gBest("speed",gameScoreVal);
   area.innerHTML='<div class="ghint">خلص الوقت!</div><div style="text-align:center;font-size:34px;font-weight:900;margin:10px 0">'+gameScoreVal+'</div><p class="muted" style="text-align:center">أفضل نتيجة ليك: '+best+'</p><div style="text-align:center"><button class="btn" onclick="gSpeed()">جرّب تاني</button></div>'; }
 },1000);
 window.__spStep=step;
}
function gSpeedAns(btn, ok){
 if(ok){ btn.style.borderColor="#22c55e"; gScore(1); } else { btn.style.borderColor="#ef4444"; }
 if(typeof window.__spStep==="function") setTimeout(window.__spStep, ok?180:420);
}

function gSpell(){
 const pool=gPool().filter(function(w){const s=String(w[0]).replace(/[^A-Za-z]/g,"");return s.length>=4&&s.length<=12});
 const w=(pool.length?pool:gPool())[Math.floor(Math.random()*(pool.length||1))];
 const clean=String(w[0]).replace(/[^A-Za-z]/g,"");
 const area=document.getElementById("gameArea");
 area.innerHTML='<div class="ghint">اكتب الكلمة الإنجليزية اللي معناها: <b>'+esc(w[1]||"")+'</b></div>'+
  '<input class="field" id="spellIn" dir="ltr" autocomplete="off" autocapitalize="off" placeholder="'+clean.length+' حروف" style="text-align:center;letter-spacing:2px;font-size:18px">'+
  '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button class="btn" onclick="gSpellCheck('+JSON.stringify(clean)+')">تحقق</button><button class="btn soft" onclick="speakText('+JSON.stringify(clean)+')"><svg class=ic><use href=#i-speaker></use></svg> اسمعها</button></div>'+
  '<div class="gmsg" id="gMsg">'+clean.length+' حروف</div>'+
  '<div style="text-align:center;margin-top:12px"><button class="btn soft" onclick="gSpell()">كلمة تانية</button></div>';
 const inp=document.getElementById("spellIn"); if(inp){ inp.focus(); inp.addEventListener("keydown",function(e){ if(e.key==="Enter") gSpellCheck(clean); }); }
}
function gSpellCheck(clean){
 const inp=document.getElementById("spellIn"), msg=document.getElementById("gMsg"); if(!inp||!msg)return;
 const v=String(inp.value||"").trim().toLowerCase();
 if(!v) return;
 if(v===clean.toLowerCase()){ msg.innerHTML='<span style="color:#22c55e">صح ✓</span>'; gScore(2); inp.disabled=true; setTimeout(gSpell,800); }
 else { msg.innerHTML='مش صح — جرّب تاني. الحرف الأول: <b dir="ltr">'+clean[0]+'</b>'; }
}

let memState={open:[],done:[],moves:0};
function gMemory(){
 const pool=gShuffle(gPool()).slice(0,4);
 const cards=[];
 pool.forEach(function(w,i){ cards.push({k:i,t:"en",txt:String(w[0])}); cards.push({k:i,t:"ar",txt:String(w[1]||"")}); });
 memState={open:[],done:[],moves:0};
 const area=document.getElementById("gameArea");
 area.innerHTML='<div class="ghint">اقلب كرتين ووصّل الكلمة بمعناها. أقل عدد محاولات أحسن.</div>'+
  '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px" id="memGrid">'+
  gShuffle(cards).map(function(c,i){return '<button class="btn soft" data-i="'+i+'" data-k="'+c.k+'" data-t="'+c.t+'" data-txt="'+esc(c.txt)+'" onclick="gMemTap(this)" style="height:74px;padding:6px;font-size:11px;overflow:hidden">؟</button>'}).join("")+
  '</div><div class="gmsg" id="gMsg">المحاولات: 0</div>';
}
function gMemTap(btn){
 if(btn.dataset.done==="1"||memState.open.length>=2||btn.classList.contains("on"))return;
 btn.classList.add("on"); btn.textContent=btn.dataset.txt;
 memState.open.push(btn);
 if(memState.open.length===2){
  memState.moves++; const msg=document.getElementById("gMsg"); if(msg)msg.textContent="المحاولات: "+memState.moves;
  const [a,b]=memState.open;
  if(a.dataset.k===b.dataset.k && a.dataset.t!==b.dataset.t){
   a.dataset.done="1"; b.dataset.done="1"; a.style.borderColor="#22c55e"; b.style.borderColor="#22c55e";
   gScore(1); memState.open=[];
   if(document.querySelectorAll('#memGrid [data-done="1"]').length===8){ const best=gBest("memory",memState.moves); const m=document.getElementById("gMsg"); if(m)m.innerHTML='خلصت في '+memState.moves+' محاولة. أحسن نتيجة: '+best+' <br><button class="btn" style="margin-top:8px" onclick="gMemory()">الجديد</button>'; }
  } else {
   setTimeout(function(){ [a,b].forEach(function(x){ x.classList.remove("on"); x.textContent="؟"; }); memState.open=[]; },700);
  }
 }
}
