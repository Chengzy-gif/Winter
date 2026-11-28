/* =========================================================
   snow.js — หิมะตกเบาๆ บนพื้นหลัง (canvas เดียว เบาเครื่อง)
   ========================================================= */

(() => {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  // ลดจำนวนเกล็ดถ้าผู้ใช้ตั้งค่า "ลดการเคลื่อนไหว" ไว้
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COUNT = reduce ? 15 : 45;
  let W = 0, H = 0, flakes = [];

  function resize() {
    // จำกัด devicePixelRatio ไว้ที่ 2 เพื่อไม่ให้ iPad รุ่นเก่าหนักเกินไป
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // เปลี่ยนขนาด canvas แล้วสีจะรีเซ็ตเป็นดำ (เช่น ตอนหมุนจอ) → ตั้งสีใหม่ทุกครั้ง
    ctx.fillStyle = '#9fc4e6'; // ฟ้าอ่อน ให้เห็นบนพื้นกระดาษสีอ่อน
  }

  function makeFlake(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -10,
      r: 1 + Math.random() * 2.6,           // ขนาดเกล็ด
      vy: 0.3 + Math.random() * 0.8,        // ความเร็วตก
      drift: Math.random() * Math.PI * 2,   // จังหวะส่ายซ้ายขวา
      a: 0.5 + Math.random() * 0.5,         // ความทึบ
    };
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.vy;
      f.drift += 0.01;
      f.x += Math.sin(f.drift) * 0.4;
      if (f.y > H + 10) Object.assign(f, makeFlake(false));
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize);
  flakes = Array.from({ length: COUNT }, () => makeFlake(true));
  requestAnimationFrame(tick);
})();
