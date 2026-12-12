/* ================= تسجيل الدخول والمزامنة (Firebase) =================
   الحالة الحالية: المشروع لسه مش مربوط، فزر الدخول مخفي والموقع شغال بالوضع المحلي.
   لما مشروع Firebase يخلص: املا FIREBASE_CONFIG من Project settings ← Your apps (Web)،
   وهتلاقي زر «دخول» ظهر لوحده في الأعلى.
   ملاحظة: لازم تضيف khaternaser5-sys.github.io في Authentication ← Settings ← Authorized domains.
   ==================================================================== */
const FIREBASE_CONFIG = null;
const FIREBASE_VERSION = "13.5.0";

let fbAuth = null, fbDb = null, fbMods = null, currentUser = null, pushTimer = null, authMode = "in";

function authMsg(t, ok) {
  const el = document.getElementById("authMsg");
  if (!el) return;
  el.textContent = t || "";
  el.style.color = ok ? "#159b70" : "#b3333f";
}
function openAuth() {
  const w = document.getElementById("authWrap");
  if (w) w.classList.add("open");
  authMsg("");
}
function closeAuth() {
  const w = document.getElementById("authWrap");
  if (w) w.classList.remove("open");
}
function continueGuest() {
  closeAuth();
  if (typeof toast === "function") toast("تمام، بياناتك محفوظة على الجهاز ده. تقدر تسجّل في أي وقت.");
}
function authTab(m) {
  authMode = m;
  document.querySelectorAll("#authTabs button").forEach((b, i) => b.classList.toggle("on", (i === 0) === (m === "in")));
  const s = document.getElementById("authSubmit");
  if (s) s.textContent = m === "in" ? "دخول" : "إنشاء حساب";
  const p = document.getElementById("authPass");
  if (p) p.autocomplete = m === "in" ? "current-password" : "new-password";
  authMsg("");
}
function authErrText(code) {
  const map = {
    "auth/invalid-email": "البريد الإلكتروني مش صحيح.",
    "auth/missing-password": "اكتب كلمة السر.",
    "auth/weak-password": "كلمة السر ضعيفة — ٦ حروف على الأقل.",
    "auth/email-already-in-use": "البريد ده معمول له حساب بالفعل. جرّب تسجيل الدخول.",
    "auth/invalid-credential": "البريد أو كلمة السر غلط.",
    "auth/wrong-password": "كلمة السر غلط.",
    "auth/user-not-found": "مفيش حساب بالبريد ده. اعمل حساب جديد.",
    "auth/too-many-requests": "محاولات كتير. استنى شوية وجرّب تاني.",
    "auth/popup-closed-by-user": "قفلت نافذة جوجل قبل ما تخلص.",
    "auth/popup-blocked": "المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرّب تاني.",
    "auth/operation-not-allowed": "طريقة الدخول دي مش متفعّلة في المشروع.",
    "auth/network-request-failed": "مشكلة في الشبكة. جرّب تاني.",
    "auth/unauthorized-domain": "الدومين ده مش مسموح في إعدادات Firebase."
  };
  const key = (code || "").replace("Firebase: ", "").trim();
  return map[key] || ("حصل خطأ: " + key);
}

async function initAuth() {
  const btn = document.getElementById("authBtn");
  if (!FIREBASE_CONFIG) { if (btn) btn.style.display = "none"; return; }
  if (btn) btn.style.display = "inline-block";
  try {
    const base = "https://www.gstatic.com/firebasejs/" + FIREBASE_VERSION + "/";
    const mods = await Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-auth.js"),
      import(base + "firebase-firestore.js")
    ]);
    const appMod = mods[0], authMod = mods[1], dbMod = mods[2];
    const app = appMod.initializeApp(FIREBASE_CONFIG);
    fbAuth = authMod.getAuth(app);
    fbDb = dbMod.getFirestore(app);
    fbMods = { authMod: authMod, dbMod: dbMod };
    authMod.onAuthStateChanged(fbAuth, async (u) => {
      currentUser = u;
      if (u) await onSignedIn(u);
      else renderAuthState();
    });
    renderAuthState();
  } catch (e) {
    if (btn) btn.style.display = "none";
    console.warn("auth init failed:", e && e.message);
  }
}

function mergeStates(local, remote) {
  local = local || {}; remote = remote || {};
  const out = { done: [], points: 0, words: [], daily: [], pron: {}, tests: {} };
  out.done = Array.from(new Set([].concat(local.done || [], remote.done || []))).sort((a, b) => a - b);
  out.words = Array.from(new Set([].concat(local.words || [], remote.words || []))).sort((a, b) => a - b);
  out.points = Math.max(local.points || 0, remote.points || 0);
  out.daily = (remote.daily && remote.daily.length) ? remote.daily : (local.daily || []);
  const p1 = local.pron || {}, p2 = remote.pron || {};
  Object.keys(Object.assign({}, p1, p2)).forEach((k) => { out.pron[k] = Math.max(p1[k] || 0, p2[k] || 0); });
  const t1 = local.tests || {}, t2 = remote.tests || {};
  Object.keys(Object.assign({}, t1, t2)).forEach((k) => { out.tests[k] = Math.max(t1[k] || 0, t2[k] || 0); });
  return out;
}

async function onSignedIn(u) {
  try {
    const dbMod = fbMods.dbMod;
    const ref = dbMod.doc(fbDb, "users", u.uid);
    const snap = await dbMod.getDoc(ref);
    const remote = snap.exists() ? snap.data() : {};
    const merged = mergeStates(state, remote);
    state = merged;
    localStorage.setItem("emaState", JSON.stringify(state));
    renderStats(); renderProgress(); renderWord(); renderPlan();
    await dbMod.setDoc(ref, Object.assign({}, state, { email: u.email || "", updatedAt: Date.now() }), { merge: true });
    renderAuthState();
    closeAuth();
    if (typeof toast === "function") toast("تم تسجيل الدخول — تقدمك اتزامن ✓");
  } catch (e) {
    authMsg("اتصلت بالحساب بس المزامنة فشلت: " + (e && e.message ? e.message : ""), false);
  }
}

function pushState(s) {
  if (!currentUser || !fbDb || !fbMods) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try {
      const dbMod = fbMods.dbMod;
      await dbMod.setDoc(dbMod.doc(fbDb, "users", currentUser.uid),
        Object.assign({}, s, { email: currentUser.email || "", updatedAt: Date.now() }), { merge: true });
    } catch (e) { /* المحاولة الجاية */ }
  }, 1200);
}
window.__syncPush = pushState;

function renderAuthState() {
  const b = document.getElementById("authBtn");
  if (!b) return;
  if (currentUser) {
    const name = (currentUser.email || currentUser.displayName || "").split("@")[0];
    b.textContent = "خروج (" + name + ")";
    b.onclick = doSignOut;
  } else {
    b.textContent = "دخول";
    b.onclick = openAuth;
  }
}

async function authSubmit() {
  if (!fbAuth) { authMsg("تسجيل الدخول لسه مش متفعّل.", false); return; }
  const email = (document.getElementById("authEmail").value || "").trim();
  const pass = document.getElementById("authPass").value || "";
  if (!email || !pass) { authMsg("اكتب البريد وكلمة السر.", false); return; }
  const a = fbMods.authMod;
  authMsg("بنجهز حسابك...", true);
  try {
    if (authMode === "in") await a.signInWithEmailAndPassword(fbAuth, email, pass);
    else await a.createUserWithEmailAndPassword(fbAuth, email, pass);
  } catch (e) {
    authMsg(authErrText(e && e.code), false);
  }
}

async function authGoogle() {
  if (!fbAuth) { authMsg("تسجيل الدخول لسه مش متفعّل.", false); return; }
  const a = fbMods.authMod;
  authMsg("بنفتح نافذة جوجل...", true);
  try {
    const provider = new a.GoogleAuthProvider();
    await a.signInWithPopup(fbAuth, provider);
  } catch (e) {
    authMsg(authErrText(e && e.code), false);
  }
}

async function doSignOut() {
  try {
    if (fbAuth && fbMods) await fbMods.authMod.signOut(fbAuth);
  } catch (e) {}
  currentUser = null;
  renderAuthState();
  if (typeof toast === "function") toast("تم تسجيل الخروج. تقدمك لسه محفوظ على الجهاز.");
}

window.addEventListener("load", initAuth);
