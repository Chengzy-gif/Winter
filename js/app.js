/* =========================================================
   app.js — ตัวควบคุมหลัก: ตัดสินว่าจะโชว์หน้าล็อกหรือหน้าเกม
   ========================================================= */

// ---------- ตัวช่วยเล็กๆ ----------
const $ = (id) => document.getElementById(id);

// เปลี่ยนหน้าจอ (ซ่อนทุกหน้า แล้วโชว์หน้าที่ต้องการ)
function showScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('is-active'));
  const el = $('screen-' + name);
  el.classList.add('is-active');
  el.scrollTop = 0;
  Collage.play(el); // ของในหน้าแปะลงมาทีละชิ้น
}

// อ่าน/เขียน localStorage แบบไม่พัง (Safari โหมดส่วนตัวอาจ error)
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  clear() { try { localStorage.clear(); } catch (e) {} },
};

// คำนวณ SHA-256 ของข้อความ → hex (ใช้เช็กรหัสโหมดทดสอบ)
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---------- โหมดทดสอบ (เฉพาะเจ้าของเกม) ----------
// เปิดด้วย ?test=<รหัส>  |  เพิ่ม &reset=1 เพื่อล้างข้อมูลทั้งหมด  |  &lock=1 เพื่อดูหน้าล็อก
async function checkTestMode() {
  const params = new URLSearchParams(location.search);
  const code = params.get('test');
  if (!code || !crypto.subtle) return null;
  if ((await sha256(code)) !== CONFIG.TEST_HASH) return null;

  if (params.get('reset') === '1') {
    store.clear();
    await DB.clearPhotos();
    await DB.clearState();
  }
  $('test-badge').hidden = false;
  return { forceLock: params.get('lock') === '1' };
}

// ---------- ข้อความแซวตามจำนวนครั้งที่เข้ามา ----------
function bumpVisitCount() {
  const n = (parseInt(store.get('visitCount'), 10) || 0) + 1;
  store.set('visitCount', String(n));
  return n;
}

function teaseFor(n) {
  if (CONFIG.TEASE_BY_VISIT[n]) return CONFIG.TEASE_BY_VISIT[n];
  const pool = CONFIG.TEASE_POOL;
  return pool[n % pool.length];
}

// ---------- นับถอยหลัง ----------
let countdownTimer = null;

function pad(n) { return String(n).padStart(2, '0'); }

function renderCountdown(msLeft) {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  // เลขวันเป็นตัวอักษรตัดแปะ: วาดใหม่เฉพาะตอนเลขเปลี่ยน
  const days = String(Math.floor(s / 86400));
  if ($('cd-d').getAttribute('aria-label') !== days) Collage.cutText($('cd-d'), days, 0, 0.5);
  $('cd-h').textContent = pad(Math.floor((s % 86400) / 3600));
  $('cd-m').textContent = pad(Math.floor((s % 3600) / 60));
  $('cd-s').textContent = pad(s % 60);
}

function startCountdown(forceLock) {
  clearInterval(countdownTimer);
  const tick = async () => {
    const left = CONFIG.UNLOCK_AT - TrueTime.now();
    renderCountdown(left);
    if (left <= 0 && !forceLock) {
      clearInterval(countdownTimer);
      // ถึงเวลาแล้ว! ซิงก์อีกรอบให้ชัวร์ก่อนเปิดประตู
      await decide();
    }
  };
  tick();
  countdownTimer = setInterval(tick, 250);
}

// ---------- หน้าล็อก ----------
function showLock(forceLock) {
  const n = bumpVisitCount();
  const [title, text] = teaseFor(n);
  $('tease-title').textContent = title;
  $('tease-text').textContent = text;
  $('visit-count').textContent = n > 1 ? `แอบมาแล้ว ${n} ครั้ง 👀` : '';

  // ถ้าเวลาในเครื่องเร็วกว่าเวลาจริงมากๆ → แซวเรื่องแอบเลื่อนวันที่
  $('clock-cheat').hidden = TrueTime.deviceSkew() < CONFIG.CHEAT_THRESHOLD_MS;

  // แนะนำ "เพิ่มไปยังหน้าจอโฮม" เฉพาะตอนเปิดใน Safari บน iPhone/iPad (ยังไม่ได้เพิ่ม)
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPad รุ่นใหม่แกล้งเป็น Mac
  const standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
  $('a2hs-tip').hidden = !(isIOS && !standalone);

  showScreen('lock');
  startCountdown(forceLock);
}

// ---------- หน้าเกม ----------
function showGame() {
  clearInterval(countdownTimer);
  Game.start(); // เริ่มเกมเควส (ต่อจากที่ค้างไว้)
}

// ---------- ตัดสินใจว่าจะโชว์หน้าไหน ----------
let testInfo = null;
let lockShown = false;

async function decide() {
  // โหมดทดสอบ: ข้ามล็อก (ยกเว้นสั่ง &lock=1 เพื่อดูหน้าล็อก)
  if (testInfo && !testInfo.forceLock) return showGame();

  const ok = await TrueTime.sync();
  if (!ok) {
    // เคยยืนยันกับเวลาจริงแล้วว่าปลดล็อก → เล่นต่อได้แม้ออฟไลน์
    if (store.get('unlocked') === '1' && !testInfo) return showGame();
    // ไม่งั้นล็อกไว้ก่อน (ปลอดภัยกว่าเปิดให้เล่น)
    clearInterval(countdownTimer);
    return showScreen('offline');
  }

  if (TrueTime.now() >= CONFIG.UNLOCK_AT && !(testInfo && testInfo.forceLock)) {
    store.set('unlocked', '1'); // จำไว้ เพราะยืนยันกับเวลาจริงแล้ว
    return showGame();
  }

  if (!lockShown) {
    lockShown = true;
    showLock(testInfo && testInfo.forceLock);
  } else {
    startCountdown(testInfo && testInfo.forceLock);
    showScreen('lock');
  }
}

// ---------- เริ่มทำงาน ----------
$('btn-retry').addEventListener('click', () => {
  showScreen('loading');
  decide();
});

// กลับมาที่แท็บ (เช่น ปิดจอแล้วเปิดใหม่) → ซิงก์เวลาใหม่
// เพราะตอน iPad หลับ นาฬิกาจับเวลาอาจหยุดเดิน
document.addEventListener('visibilitychange', () => {
  // เช็กเฉพาะตอนยังไม่เข้าเกม (หน้าโหลด/ออฟไลน์/ล็อก)
  const inGate = ['loading', 'offline', 'lock'].some((n) => $('screen-' + n).classList.contains('is-active'));
  if (document.visibilityState === 'visible' && inGate) {
    decide();
  }
});

// ลงทะเบียน Service Worker (เปิดได้ตอนออฟไลน์ + ได้ไฟล์ใหม่เสมอ)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

(async () => {
  testInfo = await checkTestMode();
  await decide();
})();
