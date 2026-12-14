/* =========================================================
   sound.js — เสียงประกอบ สังเคราะห์ด้วย Web Audio (ไม่ใช้ไฟล์เสียง)
   - เสียงเบาๆ ใสๆ แบบระฆังน้ำแข็ง
   - iPhone: ต้องแตะจอก่อน 1 ครั้งเสียงถึงจะดัง (กฎของ iOS)
   - ถ้าเปิดโหมดเงียบที่ตัวเครื่อง จะไม่มีเสียง (ปกติของ iOS)
   - ปุ่มลำโพงมุมจอ ปิด/เปิดเสียงได้ (จำค่าไว้)
   ========================================================= */

const Sound = (() => {
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem('muted') === '1'; } catch (e) {}

  // สร้าง/ปลุก AudioContext ตอนแตะจอ
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, unlock, { passive: true }));

  // เล่นโน้ต 1 ตัว: ความถี่ (Hz), เริ่มหลังกี่วินาที, ยาวกี่วินาที
  function tone(freq, start = 0, dur = 0.4, type = 'sine', vol = 0.15) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    // เสียงแบบระฆัง: ดังทันที แล้วค่อยๆ จางหาย
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // โน้ตที่ใช้ (Hz)
  const N = { C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, C6: 1047, E6: 1319, G6: 1568 };

  const sfx = {
    // แตะปุ่มทั่วไป
    tap() { tone(N.E6, 0, 0.12, 'sine', 0.06); },
    // ชัตเตอร์กล้อง
    shutter() { tone(1800, 0, 0.05, 'square', 0.05); tone(900, 0.04, 0.08, 'triangle', 0.08); },
    // ผ่านเควส: อาร์เปจจิโอขึ้น
    pass() { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.09, 0.5)); },
    // ไม่ผ่าน: เสียงต่ำลงสองโน้ต (ไม่ดุ แค่น่ารัก)
    fail() { tone(N.E5, 0, 0.18, 'triangle', 0.12); tone(N.C5, 0.15, 0.3, 'triangle', 0.12); },
    // เปิดซอง/ปลดล็อก: ระฆังระยิบระยับ
    magic() { [N.G5, N.C6, N.E6, N.G6, N.E6, N.G6].forEach((f, i) => tone(f, i * 0.07, 0.6, 'sine', 0.1)); },
    // ฉลองชนะเกม
    fanfare() {
      [N.C5, N.E5, N.G5].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.12));
      [N.C5, N.E5, N.G5, N.C6].forEach((f) => tone(f, 0.42, 1.2, 'sine', 0.08));
    },
  };

  function play(name) {
    try { if (sfx[name]) sfx[name](); } catch (e) {}
  }

  // ---------- ปุ่มเปิด/ปิดเสียง ----------
  const btn = document.getElementById('sound-toggle');
  function paint() { btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>' + (muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>') + '</svg>'; btn.setAttribute('aria-label', muted ? 'เปิดเสียง' : 'ปิดเสียง'); }
  btn.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('muted', muted ? '1' : '0'); } catch (e) {}
    paint();
    play('tap');
  });
  paint();

  return { play };
})();
