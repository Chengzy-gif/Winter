/* =========================================================
   time.js — ดึง "เวลาจริง" จากอินเทอร์เน็ต (ไม่เชื่อนาฬิกาในเครื่อง)

   หลักการ:
   1) ขอเวลาจากเซิร์ฟเวอร์ (ลองหลายแหล่ง เผื่อแหล่งไหนล่ม)
   2) จำไว้ว่า "ตอนที่ได้เวลามา" performance.now() เป็นเท่าไร
   3) เวลาปัจจุบัน = เวลาเซิร์ฟเวอร์ + เวลาที่ผ่านไปตาม performance.now()
      → performance.now() เป็นนาฬิกาจับเวลาที่ไม่สนวันที่ในเครื่อง
        ต่อให้เปลี่ยนวันที่ในตั้งค่า iPad ก็ไม่มีผล
   ========================================================= */

const TrueTime = (() => {
  let anchorServer = null; // เวลาจริง (ms) ตอนซิงก์
  let anchorPerf = 0;      // performance.now() ตอนซิงก์
  let anchorDevice = 0;    // Date.now() ของเครื่องตอนซิงก์ (ไว้จับโกง)

  // fetch แบบมีเวลาหมด ไม่ให้ค้างนานถ้าเน็ตแย่
  async function fetchWithTimeout(url, opts = {}, ms = 6000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...opts, signal: ctrl.signal, cache: 'no-store' });
    } finally {
      clearTimeout(timer);
    }
  }

  // ---------- แหล่งเวลาแต่ละแห่ง (คืนค่าเป็น ms) ----------
  const SOURCES = [
    // แหล่งที่ 1: header "Date" จากเว็บเราเอง (GitHub Pages) — เร็วสุด ไม่ติด CORS
    async () => {
      const res = await fetchWithTimeout(location.pathname + '?now=' + Math.random(), { method: 'HEAD' });
      const d = res.headers.get('Date');
      if (!d) throw new Error('no Date header');
      return Date.parse(d);
    },
    // แหล่งที่ 2: timeapi.io
    async () => {
      const res = await fetchWithTimeout('https://timeapi.io/api/Time/current/zone?timeZone=UTC');
      const j = await res.json();
      return Date.parse(j.dateTime.replace(/\.\d+$/, '') + 'Z');
    },
    // แหล่งที่ 3: worldtimeapi.org
    async () => {
      const res = await fetchWithTimeout('https://worldtimeapi.org/api/timezone/Etc/UTC');
      const j = await res.json();
      return j.unixtime * 1000;
    },
  ];

  // ตรวจว่าค่าเวลาที่ได้ "ดูสมเหตุสมผล" (กันค่าพังๆ)
  function isSane(ms) {
    return Number.isFinite(ms) &&
      ms > Date.parse('2026-01-01T00:00:00Z') &&
      ms < Date.parse('2030-01-01T00:00:00Z');
  }

  // ซิงก์เวลา: ลองทีละแหล่งจนกว่าจะสำเร็จ → true/false
  async function sync() {
    for (const source of SOURCES) {
      try {
        const t0 = performance.now();
        const serverMs = await source();
        const t1 = performance.now();
        if (!isSane(serverMs)) continue;
        // ชดเชยเวลาเดินทางของข้อมูล (เอาครึ่งหนึ่งของเวลาไป-กลับ)
        anchorServer = serverMs + (t1 - t0) / 2;
        anchorPerf = t1;
        anchorDevice = Date.now();
        return true;
      } catch (e) {
        // แหล่งนี้ไม่ได้ ลองแหล่งถัดไป
      }
    }
    return false;
  }

  return {
    sync,
    // เคยซิงก์สำเร็จแล้วหรือยัง
    get ready() { return anchorServer !== null; },
    // เวลาจริงตอนนี้ (ms)
    now() { return anchorServer + (performance.now() - anchorPerf); },
    // เวลาในเครื่องเร็ว/ช้ากว่าเวลาจริงเท่าไร (+ = เครื่องเร็วกว่า)
    deviceSkew() { return anchorDevice - anchorServer; },
  };
})();
