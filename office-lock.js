/* ============================================================
   🔒 오피스 화면 구글 로그인 잠금
   - 이 파일은 hoya-office · hoya1-office · hoya2-office 의 index.html 이 함께 씁니다.
   - 로그인한 구글 계정이 사장님 계정(Firebase UID)일 때만 잠금을 풀고,
     Firestore users/{uid}/offices/{오피스} 문서에서 내용을 읽어 화면을 그립니다.
   - 다른 계정이면 즉시 signOut() 하고 "접근 권한이 없는 계정입니다"만 보여 줍니다.
   - 페이지 쪽에서 window.renderOfficeData(data) 를 준비해 두면 이 파일이 호출합니다.
   ============================================================ */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD0eri3D8SGTnqXkF_Clz9iyIBUdtf-jpo",
  authDomain: "ai-joint-office-sync.firebaseapp.com",
  projectId: "ai-joint-office-sync",
  storageBucket: "ai-joint-office-sync.firebasestorage.app",
  messagingSenderId: "724166527282",
  appId: "1:724166527282:web:4f24141a035c41f872af2b"
};
/* 사장님 계정만 통과 — uid 또는 이메일이 같아야 합니다. */
const OWNER_UID = 'EDDzh28FaWMqTqy3rcEQQJt35c43';
const OWNER_EMAIL = 'arielshin10@gmail.com';
const SDK = 'https://www.gstatic.com/firebasejs/13.4.0';

const OFFICE_KEY = String(document.body.getAttribute('data-office') || '').trim();
const msgEl = document.getElementById('lockMsg');
const btnEl = document.getElementById('lockSignIn');

function setMsg(text, kind) {
  if (!msgEl) return;
  msgEl.textContent = text || '';
  msgEl.className = 'lockmsg' + (kind ? ' ' + kind : '');
}
function setBusy(on) {
  if (!btnEl) return;
  btnEl.disabled = !!on;
  btnEl.textContent = on ? '로그인 중…' : 'Google로 로그인';
}
function lock() { document.body.classList.add('is-locked'); }
function unlock() { document.body.classList.remove('is-locked'); }

let denied = false;

(async function () {
  let A, F, auth, db, provider;
  try {
    const [{ initializeApp }, authMod, fsMod] = await Promise.all([
      import(SDK + '/firebase-app.js'),
      import(SDK + '/firebase-auth.js'),
      import(SDK + '/firebase-firestore.js')
    ]);
    A = authMod; F = fsMod;
    const app = initializeApp(FIREBASE_CONFIG);
    auth = A.getAuth(app);
    db = F.getFirestore(app);
    provider = new A.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
  } catch (err) {
    setMsg('로그인 모듈을 불러오지 못했어요. 새로고침해 주세요.', 'err');
    return;
  }

  function allowed(u) {
    return !!u && (u.uid === OWNER_UID || String(u.email || '').toLowerCase() === OWNER_EMAIL);
  }

  async function open(u) {
    setMsg('불러오는 중…');
    const snap = await F.getDoc(F.doc(db, 'users', u.uid, 'offices', OFFICE_KEY));
    if (!snap.exists()) throw new Error('no-data');
    const d = snap.data() || {};
    const data = d.json ? JSON.parse(d.json) : d;
    if (typeof window.renderOfficeData !== 'function') throw new Error('renderer-missing');
    window.renderOfficeData(data, { source: 'firestore', updatedLabel: d.updatedLabel || '' });
    unlock();
    setMsg('');
  }

  A.getRedirectResult(auth).catch(function (err) {
    setMsg('로그인 결과를 확인하지 못했어요: ' + ((err && (err.code || err.message)) || err), 'err');
  });

  A.onAuthStateChanged(auth, async function (u) {
    if (!u) {
      if (!denied) setMsg('');
      lock();
      return;
    }
    if (!allowed(u)) {
      denied = true;
      setMsg('접근 권한이 없는 계정입니다. 본인 계정으로 다시 로그인해 주세요.', 'err');
      try { await A.signOut(auth); } catch (e) {}
      lock();
      return;
    }
    denied = false;
    try {
      await open(u);
    } catch (err) {
      lock();
      const c = (err && (err.code || err.message)) || String(err);
      setMsg(c === 'no-data'
        ? '아직 이 오피스 데이터가 없어요. 잠시 뒤 다시 열어 주세요.'
        : '데이터를 불러오지 못했어요: ' + c, 'err');
    }
  });

  if (btnEl) btnEl.addEventListener('click', async function () {
    setBusy(true);
    setMsg('');
    try {
      await A.signInWithPopup(auth, provider);
    } catch (err) {
      const c = (err && err.code) || '';
      if (/popup-blocked/i.test(c)) {
        try { await A.signInWithRedirect(auth, provider); return; } catch (e2) {
          setMsg('로그인 창을 열지 못했어요: ' + c, 'err');
          return;
        }
      }
      if (/popup-closed-by-user|cancelled-popup-request/i.test(c)) setMsg('로그인을 취소했어요. 다시 누르면 열립니다.');
      else setMsg('로그인하지 못했어요: ' + (c || (err && err.message) || err), 'err');
    } finally {
      setBusy(false);
    }
  });
})();
