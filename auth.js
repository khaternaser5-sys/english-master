window.__emaAuthLoaded=true;

/* ============ الحساب والمزامنة (Supabase) ============ */
const SB_URL = "https://pgqxtkekinxegrzailvd.supabase.co";
const SB_KEY = "sb_publishable_rol3cprZWRCAIrwP67lbbA_LLxKrHq5";
let sb = null, sbUser = null, authMode = "login", resetEmail = "", pendingPush = null;
function sbClient() {
  if (sb) return sb;
  if (!window.supabase || !window.supabase.createClient) return null;
  sb = window.supabase.createClient(SB_URL, SB_KEY);
  return sb;
}
function authErr(msg) {
  var m = String(msg || "").toLowerCase();
  if (m.indexOf("rate limit") > -1) return "بعتنالك رسائل كتير في وقت قصير. استنى دقيقة وحاول تاني.";
  if (m.indexOf("invalid login") > -1) return "الإيميل أو كلمة السر مش صح.";
  if (m.indexOf("not confirmed") > -1) return "لازم تأكد إيميلك الأول. اضغط «إعادة إرسال رابط التأكيد» تحت.";
  if (m.indexOf("user not found") > -1) return "مفيش حساب بالإيميل ده. اعمل حساب جديد.";
  if (m.indexOf("password should be") > -1) return "كلمة السر قصيرة. ٨ حروف على الأقل.";
  return "حصلت مشكلة، جرّب تاني بعد شوية.";
}
function afield(id) {
  var all = [].slice.call(document.querySelectorAll("#" + id));
  return all.filter(function (e) { return e.offsetParent !== null; })[0] || all[0];
}
function authBox() {
  try { if (document.body.classList.contains("gated")) { const g = document.getElementById("gateBox"); if (g) return g; } } catch (e) {}
  return document.getElementById("accountBox") || document.getElementById("gateBox");
}
function backToAuth() {
  let gated = false; try { gated = document.body.classList.contains("gated"); } catch (e) {}
  if (gated) renderGate(); else renderAccount();
}
function authMsg(t, ok) {
  const all = [].slice.call(document.querySelectorAll("#authMsg"));
  const el = all.filter(function (e) { return e.offsetParent !== null; })[0] || all[0];
  if (el) el.innerHTML = '<div class="feedback ' + (ok ? "success" : "warning") + '" style="margin-top:10px">' + t + "</div>";
}
function renderAccount() {
  const box = document.getElementById("accountBox");
  if (!box) return;
  if (!sbClient()) {
    box.innerHTML = '<div class="panel"><p class="muted">مكتبة الحساب مش متحملة (يمكن مفيش إنترنت). كل حاجة شغالة محليًا زي ما هي، والمزامنة هتشتغل أول ما النت يرجع.</p></div>';
    return;
  }
  if (sbUser) {
    const meta = sbUser.user_metadata || {};
    const at = meta.synced_at ? new Date(meta.synced_at).toLocaleString("ar-EG") : "لسه";
    box.innerHTML = '<div class="panel"><h2>حسابك</h2>' +
      '<div class="goalrow"><span>الإيميل</span><b dir="ltr">' + esc(sbUser.email || "") + "</b></div>" +
      '<div class="goalrow"><span>آخر مزامنة</span><b>' + at + "</b></div>" +
      '<p class="muted" style="font-size:12px;margin-top:10px">تقدمك بيتحفظ على حسابك، فتقدر تفتح التطبيق من أي جهاز وتلاقيه زي ما هو.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" onclick="cloudPush(true)">مزامنة دلوقتي</button>' +
      '<button class="btn soft" onclick="cloudPull(true)">اسحب من الحساب</button>' +
      '<button class="btn gray" onclick="signOut()">تسجيل الخروج</button></div><div id="authMsg"></div></div>';
    return;
  }
  box.innerHTML = gateFormHtml(false);

}
function gateFormHtml(inGate) {
  return '<div class="panel"><div class="tabs" style="margin-bottom:12px">' +
    '<button class="' + (authMode === "login" ? "on" : "") + '" onclick="setAuthMode(\'login\')">دخول</button>' +
    '<button class="' + (authMode === "signup" ? "on" : "") + '" onclick="setAuthMode(\'signup\')">حساب جديد</button></div>' +
    '<label class="mini">الإيميل</label><input class="field" id="authEmail" type="email" dir="ltr" placeholder="you@example.com" autocomplete="email">' +
    '<label class="mini" style="display:block;margin-top:10px">كلمة السر</label>' +
    '<div style="position:relative"><input class="field" id="authPass" type="password" dir="ltr" placeholder="••••••••" autocomplete="current-password" style="padding-left:70px" oninput="passHint(this.value)">' +
    '<button class="btn gray" style="position:absolute;left:6px;top:50%;transform:translateY(-50%);padding:6px 10px;font-size:11px" onclick="togglePass()" id="passBtn">إظهار</button></div>' +
    '<div id="passHint" class="mini" style="margin-top:6px;min-height:16px"></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" onclick="' + (authMode === "login" ? "doLogin" : "doSignup") + '()">' + (authMode === "login" ? "دخول" : "إنشاء حساب") + "</button>" +
    '<button class="btn soft" onclick="showForgot()">نسيت كلمة السر؟</button></div>' +
    '<div style="margin-top:10px"><button class="btn gray" style="width:100%;font-size:12px" onclick="resendConfirm()">إعادة إرسال رابط التأكيد</button></div><div id="authMsg"></div>' +
    '<p class="muted" style="font-size:11px;margin-top:12px">التطبيق مجاني ومفيش إعلانات ولا تتبع ولا بيع بيانات. تقدمك بيتحفظ على حسابك.</p>' +
    (inGate ? '<button class="btn soft" style="width:100%;margin-top:10px" onclick="guestMode()">دخول كحساب ضيف</button><div class="mini" style="text-align:center;margin-top:6px;line-height:1.7">الضيف يفتح دروس وفيديوهات المستوى الأول بس، من غير اختبارات ولا مدرّس ذكي ولا حفظ للتقدم. سجّل حساب مجاني عشان تفتح كل حاجة.</div>' : '') +
    "</div>";
}
function renderGate() {
  const b = document.getElementById("gateBox");
  if (!b) return;
  if (!sbClient()) {
    b.innerHTML = '<div class="panel"><h2>محتاجين نت</h2><p class="muted" style="font-size:12px">تسجيل الدخول محتاج إنترنت. تقدر تكمل من غير حساب دلوقتي، وتقدمك هيتحفظ على الجهاز.</p><button class="btn" style="margin-top:12px" onclick="guestMode()">كمّل من غير حساب</button></div>';
    return;
  }
  b.innerHTML = gateFormHtml(true);
}
function showGate() {
  const g = document.getElementById("authGate");
  const box = document.getElementById("gateBox");
  if (!g || !box) return;              // no gate markup in this build: never hide the app
  renderGate();
  if (!String(box.innerHTML || "").trim()) return;
  g.style.display = "flex";
  document.body.classList.add("gated");
}
function hideGate() {
  document.body.classList.remove("gated");
  const g = document.getElementById("authGate"); if (g) g.style.display = "none";
  const b = document.getElementById("gateBox"); if (b) b.innerHTML = "";
}
function doLogout() {
  let guest = false;
  try { guest = localStorage.getItem("emaGuest") === "1"; } catch (e) {}
  if (guest) { try { localStorage.removeItem("emaGuest"); } catch (e) {} showGate(); toast("خرجت من وضع الضيف. سجّل حسابك عشان تفتح كل حاجة."); return; }
  signOut();
}
function updateAuthUi() {
  const out = document.getElementById("navLogout");
  const txt = document.getElementById("navLogoutTxt");
  let guest = false;
  try { guest = localStorage.getItem("emaGuest") === "1"; } catch (e) {}
  if (out) out.style.display = (sbUser || guest) ? "flex" : "none";
  if (txt) txt.textContent = sbUser ? "تسجيل خروج" : (guest ? "خروج من وضع الضيف" : "تسجيل خروج");
  const nav = document.getElementById("navAdmin");
  if (nav) nav.style.display = (typeof isAdminUser === "function" && isAdminUser()) ? "flex" : "none";
}
function guestMode() { try { localStorage.setItem("emaGuest", "1"); } catch (e) {} hideGate(); updateAuthUi(); toast("دخلت كضيف: المستوى الأول بس، من غير اختبارات ولا مدرّس ولا حفظ تقدم."); }
function passHint(v){
  const el = afield("passHint");
  if (!el) return;
  const s = String(v || "");
  if (!s) { el.textContent = ""; return; }
  const strong = s.length >= 10 && /[0-9]/.test(s) && /[A-Za-z]/.test(s);
  const ok = s.length >= 8 && (/[0-9]/.test(s) || /[A-Za-z]/.test(s));
  if (s.length < 8) { el.style.color = "#ff9fb0"; el.textContent = "٨ حروف على الأقل."; return; }
  if (strong) { el.style.color = "#7df0b4"; el.textContent = "كلمة سر قوية ✓"; return; }
  if (ok) { el.style.color = "#ffd58a"; el.textContent = "مقبولة، ويُفضّل ١٠ حروف مع رقم."; return; }
  el.style.color = "#ffd58a"; el.textContent = "زوّد رقم أو حرف إنجليزي.";
}
function setAuthMode(m) { authMode = m; renderAccount(); renderGate(); }
function togglePass() {
  const p = afield("authPass"), b = afield("passBtn");
  if (!p) return;
  p.type = p.type === "password" ? "text" : "password";
  if (b) b.textContent = p.type === "password" ? "إظهار" : "إخفاء";
}
async function resendConfirm() {
  const c = sbClient(); if (!c) { authMsg("محتاجين نت عشان نبعت الرابط."); return; }
  const email = (afield("authEmail").value || "").trim();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { authMsg("اكتب إيميلك الأول في الخانة اللي فوق."); return; }
  authMsg("بنبعت الرابط…", true);
  const r = await c.auth.resend({ type: "signup", email: email });
  if (r.error) { authMsg("مش قادر أبعت دلوقتي: " + r.error.message); return; }
  authMsg("بعتنالك رابط تأكيد جديد على " + esc(email) + " ✓ افتح الإيميل واضغط الرابط، وبعدها سجّل دخول. لو مش لاقيه بص في Spam أو Promotions.", true);
}
async function doSignup() {
  const c = sbClient(); if (!c) return;
  const email = (afield("authEmail").value || "").trim();
  const pass = (afield("authPass").value || "");
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { authMsg("اكتب إيميل صحيح."); return; }
  if (pass.length < 8) { authMsg("كلمة السر لازم ٨ حروف على الأقل."); return; }
  const r = await c.auth.signUp({ email: email, password: pass });
  if (r.error) { authMsg(r.error.message); return; }
  if (r.data.user && !r.data.session) { authMsg("بعتنالك رسالة تأكيد على الإيميل. افتحها واضغط التأكيد وبعدها سجّل الدخول.", true); return; }
  authMsg("تم إنشاء الحساب ✓", true);
  await afterAuth(r.data.session);
}
async function doLogin() {
  const c = sbClient(); if (!c) return;
  const email = (afield("authEmail").value || "").trim();
  const pass = (afield("authPass").value || "");
  const r = await c.auth.signInWithPassword({ email: email, password: pass });
  if (r.error) { authMsg(r.error.message); return; }
  await afterAuth(r.data.session);
}
async function afterAuth(session) {
  sbUser = session ? session.user : null;
  if (sbUser) { try { localStorage.removeItem("emaGuest"); } catch (e) {} hideGate(); try{ if(typeof renderAdmin==="function" && typeof isAdminUser==="function" && isAdminUser()){var n=document.getElementById("navAdmin"); if(n)n.style.display="flex";} }catch(e){} }
  renderAccount();
  if (sbUser) await cloudPull(false);
}
function showForgot() {
  const box = authBox();
  if (!box) return;
  box.innerHTML = '<div class="panel"><h2>نسيت كلمة السر</h2>' +
    '<p class="muted" style="font-size:12px">اكتب إيميلك، هنبعتلك كود ٦ أرقام. تدخله وتكتب كلمة سر جديدة.</p>' +
    '<input class="field" id="fgEmail" type="email" dir="ltr" placeholder="you@example.com">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" onclick="sendReset()">ابعت الكود</button><button class="btn gray" onclick="backToAuth()">رجوع</button></div><div id="authMsg"></div></div>';
}
async function sendReset() {
  const c = sbClient(); if (!c) return;
  const email = (document.getElementById("fgEmail").value || "").trim();
  if (!email) { authMsg("اكتب الإيميل الأول"); return; }
  const r = await c.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false } });
  if (r.error) { authMsg(authErr(r.error.message)); return; }
  resetEmail = email;
  const box = authBox();
  box.innerHTML = '<div class="panel"><h2>ادخل الكود</h2><p class="muted" style="font-size:12px">بعتنالك كود ٦ أرقام على ' + esc(email) + "</p>" +
    '<input class="field" id="fgCode" dir="ltr" inputmode="numeric" maxlength="6" placeholder="123456" style="letter-spacing:6px;text-align:center;font-size:20px">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" onclick="verifyReset()">تأكيد الكود</button><button class="btn gray" onclick="backToAuth()">رجوع</button></div><div id="authMsg"></div></div>';
}
async function verifyReset() {
  const c = sbClient(); if (!c) return;
  const token = (document.getElementById("fgCode").value || "").trim();
  const r = await c.auth.verifyOtp({ email: resetEmail, token: token, type: "email" });
  if (r.error) { authMsg("الكود مش صح أو انتهت مدته. جرّب تبعته تاني."); return; }
  sbUser = r.data.session ? r.data.session.user : null;
  const box = authBox();
  box.innerHTML = '<div class="panel"><h2>كلمة سر جديدة</h2><p class="muted" style="font-size:12px">الكود صح ✓ اكتب كلمة السر الجديدة.</p>' +
    '<div style="position:relative"><input class="field" id="newPass" type="password" dir="ltr" placeholder="كلمة السر الجديدة" style="padding-left:70px">' +
    '<button class="btn gray" style="position:absolute;left:6px;top:50%;transform:translateY(-50%);padding:6px 10px;font-size:11px" onclick="(function(){var p=document.getElementById(\'newPass\');p.type=p.type===\'password\'?\'text\':\'password\';})()">إظهار</button></div>' +
    '<button class="btn" style="margin-top:12px" onclick="setNewPass()">حفظ كلمة السر</button><div id="authMsg"></div></div>';
}
async function setNewPass() {
  const c = sbClient(); if (!c) return;
  const p = (document.getElementById("newPass").value || "");
  if (p.length < 6) { authMsg("كلمة السر ٦ حروف على الأقل"); return; }
  const r = await c.auth.updateUser({ password: p });
  if (r.error) { authMsg(r.error.message); return; }
  authMsg("اتغيرت كلمة السر ✓", true);
  renderAccount();
}
function signOut() {
  const c = sbClient(); if (c) c.auth.signOut();
  sbUser = null; renderAccount();
  try { localStorage.removeItem("emaGuest"); } catch (e) {}
  updateAuthUi();
  showGate();
  toast("تم تسجيل الخروج. تقدمك على الجهاز زي ما هو.");
}
function cloudPayload() {
  return { points: state.points || 0, done: state.done || [], words: state.words || [], myWords: state.myWords || [], srs: state.srs || {}, placed: state.placed || "", voice: state.voice || "orion", streak: state.streak || 0, bestStreak: state.bestStreak || 0, sessions: state.sessions || 0, xpToday: state.xpToday || 0, xpDay: state.xpDay || "", goalDays: state.goalDays || 0, daily: state.daily || [] };
}
async function cloudPush(manual) {
  const c = sbClient(); if (!c || !sbUser) return;
  const payload = cloudPayload();
  payload.synced_at = new Date().toISOString();
  const r = await c.auth.updateUser({ data: { progress: payload } });
  if (r.error) { if (manual) authMsg(r.error.message); return; }
  if (manual) authMsg("اتزامن ✓", true);
  renderAccount();
}
async function cloudPull(manual) {
  const c = sbClient(); if (!c || !sbUser) return;
  const meta = sbUser.user_metadata || {};
  const p = meta.progress;
  if (!p) { await cloudPush(false); if (manual) authMsg("مفيش تقدم محفوظ على الحساب، رفعنا تقدم الجهاز.", true); return; }
  const localDone = (state.done || []).length, serverDone = (p.done || []).length;
  const serverWins = serverDone > localDone || (p.points || 0) > (state.points || 0);
  if (serverWins) {
    state.points = p.points || state.points;
    state.done = p.done || state.done;
    state.words = p.words || state.words;
    state.myWords = p.myWords || state.myWords;
    state.srs = p.srs || state.srs;
    state.placed = p.placed || state.placed;
    if (p.voice) state.voice = p.voice;
    state.streak = p.streak || state.streak;
    state.bestStreak = p.bestStreak || state.bestStreak;
    state.sessions = p.sessions || state.sessions;
    state.daily = p.daily || state.daily;
    save(true);
    if (manual) authMsg("تم سحب تقدمك من الحساب ✓", true);
    if (typeof renderStats === "function") renderStats();
    if (typeof renderReview === "function") renderReview();
  } else {
    await cloudPush(false);
    if (manual) authMsg("تقدم الجهاز أحدث، رفعناه للحساب ✓", true);
  }
}
function initAuth() {
  const c = sbClient();
  if (!c) { renderGate(); return; }
  c.auth.getSession().then(function (r) {
    sbUser = r.data && r.data.session ? r.data.session.user : null;
    let guest = false;
    try { guest = localStorage.getItem("emaGuest") === "1"; } catch (e) {}
    if (sbUser || guest) hideGate(); else showGate();
    updateAuthUi();
    try{ if(sbUser && typeof isAdminUser==="function" && isAdminUser()){var n=document.getElementById("navAdmin"); if(n)n.style.display="flex";} }catch(e){}
    if (typeof renderAccount === "function") renderAccount();
  }).catch(function () { renderGate(); setTimeout(function(){ try{ if(typeof window.__emaUngate==="function" && !String((document.getElementById("gateBox")||{}).innerHTML||"").trim()) window.__emaUngate(); }catch(e){} }, 100); });
  c.auth.onAuthStateChange(function (_e, session) {
    sbUser = session ? session.user : null;
    if (sbUser) { try { localStorage.removeItem("emaGuest"); } catch (e) {} hideGate(); }
    updateAuthUi();
  });
}
window.addEventListener("load", function () { setTimeout(initAuth, 800); });
