/* =========================================================
   album.js — วาดอัลบั้มแบบ "หน้าสมุดภาพแปะของ" แล้วส่งออกเป็น PNG
   (1080×1920 พอดีจอมือถือ / สตอรี่ IG)

   มี 2 แบบ:
   1) อัลบั้มเควส 6 รูป (เปิดเองตอนเล่นจบ)
   2) อัลบั้มพิเศษ 12 เดือน: เลือกรูปที่ชอบที่สุดของแต่ละเดือนจากเครื่อง

   ทั้งสองแบบเลือก "ธีม" ได้ (สี เศษกระดาษ ลายพื้น สติกเกอร์)
   ธีมไม่ได้วาดตัวละครจริง ใช้แค่โทนสีและของตกแต่งที่ชวนให้นึกถึง

   การบันทึกบน iPhone/iPad:
   ปุ่มบันทึก → เมนูแชร์ของ iOS → "บันทึกภาพ" / ส่งเข้า IG ได้
   ถ้าแชร์ไม่ได้ → ดาวน์โหลดไฟล์ / กดค้างที่รูป → "เพิ่มไปยังรูปภาพ"
   ========================================================= */

const Album = (() => {
  const W = 1080, H = 1920;
  const HEAD = "'Pattaya', 'Thonburi', sans-serif";
  const HAND = "'Sriracha', 'Thonburi', sans-serif";
  const UI = "'Kodchasan', 'Thonburi', sans-serif";
  const SERIF = "'Chonburi', serif";
  const CUT = "'Abril Fatface', Georgia, serif";
  const $ = (id) => document.getElementById(id);

  // ---------- ธีม ----------
  // stickers: 9 ช่อง ตามตำแหน่ง SPOTS ด้านล่าง (ใส่สีได้ด้วย "ชื่อ@#สี")
  const THEMES = {
    winter: {
      name: 'Winter', bg: '#d9ecf9', grid: 'rgba(169,203,231,.45)',
      scraps: ['#7cc7e8', '#7fdcb4', '#f59ab8', '#c9de3c', '#3d63a8', '#fff6dc', '#fff6dc', '#7fdcb4'],
      motif: 'flake', motifColor: '#ffffff', ink: '#26406a',
      papers: [['#3d63a8', '#fff', CUT], ['#fff', '#26406a', HEAD], ['#f59ab8', '#26406a', SERIF], ['#7fdcb4', '#26406a', HAND], ['#c9de3c', '#26406a', CUT], ['#26406a', '#bcdcf3', UI]],
      banner: '#3d63a8', bannerText: '#ffffff', bannerSub: '#d6e45a',
      tapes: [['rgba(246,179,201,.85)', 'rgba(255,255,255,.75)'], ['rgba(143,191,230,.85)', 'rgba(230,243,252,.8)'], ['rgba(214,228,90,.8)', 'rgba(244,248,211,.8)']],
      stickers: ['hamsterHat', 'soda', 'star', 'egg', 'cherry', 'heart', 'sparkle', 'hamster', 'sparkle'],
    },
    herta: {
      name: 'Herta', bg: '#ece4f8', grid: 'rgba(160,130,210,.32)',
      scraps: ['#b79be6', '#7b5bb6', '#f7f2ff', '#3b2a63', '#d9c8f5', '#e7c56a', '#9d84d6', '#ffffff'],
      motif: 'star', motifColor: '#ffffff', ink: '#3b2a63',
      papers: [['#7b5bb6', '#fff', CUT], ['#fff', '#3b2a63', HEAD], ['#d9c8f5', '#3b2a63', SERIF], ['#3b2a63', '#e7c56a', UI], ['#b79be6', '#fff', CUT], ['#e7c56a', '#3b2a63', HAND]],
      banner: '#5b3f96', bannerText: '#ffffff', bannerSub: '#e7c56a',
      tapes: [['rgba(183,155,230,.85)', 'rgba(255,255,255,.75)'], ['rgba(231,197,106,.8)', 'rgba(255,250,230,.8)'], ['rgba(123,91,182,.75)', 'rgba(236,228,248,.8)']],
      stickers: ['moon', 'star@#e7c56a', 'sparkle@#b79be6', 'crown', 'star@#b79be6', 'sparkle@#e7c56a', 'heart@#b79be6', 'moon', 'sparkle@#7b5bb6'],
    },
    sandrone: {
      name: 'Sandrone', bg: '#efe4d0', grid: 'rgba(150,120,80,.28)',
      scraps: ['#2f5d5a', '#b08d57', '#7a3e3e', '#d8c3a0', '#1f3b3a', '#f7efe0', '#a66e4e', '#c9b28a'],
      motif: 'gear', motifColor: '#b08d57', ink: '#2b2420',
      papers: [['#2f5d5a', '#f7efe0', CUT], ['#f7efe0', '#2b2420', SERIF], ['#b08d57', '#fff', HEAD], ['#7a3e3e', '#f7efe0', CUT], ['#1f3b3a', '#e3c27a', UI], ['#d8c3a0', '#2b2420', SERIF]],
      banner: '#2f5d5a', bannerText: '#f7efe0', bannerSub: '#e3c27a',
      tapes: [['rgba(176,141,87,.8)', 'rgba(247,239,224,.8)'], ['rgba(47,93,90,.7)', 'rgba(216,195,160,.8)'], ['rgba(122,62,62,.7)', 'rgba(247,239,224,.8)']],
      stickers: ['gear@#b08d57', 'cup', 'gear@#2f5d5a', 'bow@#7a3e3e', 'gear@#b08d57', 'star@#b08d57', 'bow@#2f5d5a', 'gear@#7a3e3e', 'sparkle@#e3c27a'],
    },
    hamster: {
      name: 'Hamster', bg: '#fff1dc', grid: 'rgba(220,170,110,.32)',
      scraps: ['#f6c27a', '#f2a65a', '#fff8ec', '#c98a4a', '#f7d9a8', '#ffd6d6', '#e8b27a', '#fde7c4'],
      motif: 'paw', motifColor: '#ffffff', ink: '#5a3a22',
      papers: [['#c98a4a', '#fff', CUT], ['#fff', '#5a3a22', HEAD], ['#ffd6d6', '#5a3a22', HAND], ['#f2a65a', '#fff', SERIF], ['#5a3a22', '#fff1b8', UI], ['#f7d9a8', '#5a3a22', CUT]],
      banner: '#c98a4a', bannerText: '#ffffff', bannerSub: '#fff1b8',
      tapes: [['rgba(246,194,122,.85)', 'rgba(255,255,255,.75)'], ['rgba(255,214,214,.9)', 'rgba(255,255,255,.75)'], ['rgba(201,138,74,.7)', 'rgba(253,231,196,.85)']],
      stickers: ['hamsterHat', 'seed', 'paw', 'hamster', 'seed', 'heart@#f6a5b0', 'paw', 'hamster', 'sparkle@#f2a65a'],
    },
    chigiri: {
      name: 'Chigiri', bg: '#fbe9ec', grid: 'rgba(210,90,110,.22)',
      scraps: ['#c8324a', '#f48ca0', '#ffffff', '#2b2b33', '#e86a7f', '#ffd1d9', '#9e1f35', '#f7c6cf'],
      motif: 'petal', motifColor: '#ffffff', ink: '#3a1a22',
      papers: [['#c8324a', '#fff', CUT], ['#fff', '#3a1a22', HEAD], ['#2b2b33', '#ffd1d9', UI], ['#f48ca0', '#3a1a22', SERIF], ['#9e1f35', '#fff', CUT], ['#ffd1d9', '#9e1f35', HAND]],
      banner: '#c8324a', bannerText: '#ffffff', bannerSub: '#ffd1d9',
      tapes: [['rgba(200,50,74,.75)', 'rgba(255,255,255,.75)'], ['rgba(43,43,51,.7)', 'rgba(255,209,217,.8)'], ['rgba(244,140,160,.85)', 'rgba(255,255,255,.75)']],
      stickers: ['rose', 'ball', 'sparkle@#f48ca0', 'rose', 'ball', 'heart@#c8324a', 'star@#f48ca0', 'rose', 'sparkle@#c8324a'],
    },
    magical: {
      name: 'สาวน้อยเวทมนตร์', bg: '#fde8f4', grid: 'rgba(220,140,200,.28)',
      scraps: ['#ff9fd2', '#c7a6ff', '#9fe7d8', '#fff3a6', '#ffd0ea', '#b4e1ff', '#ffffff', '#e7b8ff'],
      motif: 'heart', motifColor: '#ffffff', ink: '#5a2a6a',
      papers: [['#ff9fd2', '#fff', CUT], ['#fff', '#5a2a6a', HEAD], ['#c7a6ff', '#fff', SERIF], ['#9fe7d8', '#5a2a6a', HAND], ['#fff3a6', '#5a2a6a', CUT], ['#5a2a6a', '#ffd0ea', UI]],
      banner: '#c56bd6', bannerText: '#ffffff', bannerSub: '#fff3a6',
      tapes: [['rgba(255,159,210,.85)', 'rgba(255,255,255,.75)'], ['rgba(199,166,255,.85)', 'rgba(255,255,255,.75)'], ['rgba(159,231,216,.85)', 'rgba(255,255,255,.75)']],
      stickers: ['wand', 'star@#fff3a6', 'heart@#ff9fd2', 'bow@#c7a6ff', 'sparkle@#9fe7d8', 'star@#ff9fd2', 'heart@#c7a6ff', 'wand', 'sparkle@#ff9fd2'],
    },
    maid: {
      name: 'Maid', bg: '#f7f4f2', grid: 'rgba(40,40,40,.1)',
      scraps: ['#222428', '#ffffff', '#f6c7d6', '#3a3d44', '#fdf0f4', '#d9d4d0', '#222428', '#ffffff'],
      motif: 'bow', motifColor: '#222428', ink: '#222428',
      papers: [['#222428', '#fff', CUT], ['#fff', '#222428', HEAD], ['#f6c7d6', '#222428', SERIF], ['#3a3d44', '#f6c7d6', UI], ['#fff', '#222428', CUT], ['#fdf0f4', '#222428', HAND]],
      banner: '#222428', bannerText: '#ffffff', bannerSub: '#f6c7d6',
      tapes: [['rgba(34,36,40,.75)', 'rgba(255,255,255,.8)'], ['rgba(246,199,214,.9)', 'rgba(255,255,255,.8)'], ['rgba(217,212,208,.9)', 'rgba(255,255,255,.8)']],
      stickers: ['bow@#222428', 'cup', 'heart@#f6a5c0', 'bow@#f6a5c0', 'cherry', 'sparkle@#d9d4d0', 'heart@#222428', 'cup', 'bow@#222428'],
    },
    idol: {
      name: 'Idol', bg: '#fff0f7', grid: 'rgba(255,90,170,.18)',
      scraps: ['#ff5aa8', '#43d1f0', '#fff05a', '#a66bff', '#ffffff', '#ff9bd0', '#5af0c2', '#ffd2ea'],
      motif: 'note', motifColor: '#ffffff', ink: '#3a1640',
      papers: [['#ff5aa8', '#fff', CUT], ['#fff', '#3a1640', HEAD], ['#43d1f0', '#fff', SERIF], ['#fff05a', '#3a1640', HAND], ['#a66bff', '#fff', CUT], ['#3a1640', '#ff9bd0', UI]],
      banner: '#ff5aa8', bannerText: '#ffffff', bannerSub: '#fff05a',
      tapes: [['rgba(255,90,168,.8)', 'rgba(255,255,255,.75)'], ['rgba(67,209,240,.8)', 'rgba(255,255,255,.75)'], ['rgba(255,240,90,.85)', 'rgba(255,255,255,.75)']],
      stickers: ['lightstick', 'crown', 'star@#fff05a', 'note@#a66bff', 'heart@#ff5aa8', 'note@#43d1f0', 'star@#ff5aa8', 'lightstick', 'sparkle@#43d1f0'],
    },
  };
  const THEME_ORDER = ['winter', 'herta', 'sandrone', 'hamster', 'chigiri', 'magical', 'maid', 'idol'];
  let themeKey = 'winter';

  const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const monthKey = (i) => 'm' + String(i + 1).padStart(2, '0');

  // ---------- ตัวช่วยวาด ----------
  function loadImage(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  // วาดรูปแบบ "cover" (เต็มกรอบ ตัดส่วนเกิน)
  function drawCover(ctx, img, x, y, w, h) {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / s, sh = h / s;
    const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // สุ่มแบบคงที่ (ได้ตำแหน่งเดิมทุกครั้ง ภาพจะไม่เปลี่ยนไปมา)
  function seeded(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }

  function paperShadow(ctx, on) {
    ctx.shadowColor = on ? 'rgba(26, 45, 68, 0.28)' : 'transparent';
    ctx.shadowBlur = on ? 18 : 0;
    ctx.shadowOffsetY = on ? 8 : 0;
  }

  // สี่เหลี่ยมขอบกระดาษฉีก (ขอบบน-ล่างหยัก)
  function tornRect(ctx, x, y, w, h, rnd, jag = 10) {
    ctx.beginPath();
    ctx.moveTo(x, y + rnd() * jag);
    for (let i = 1; i <= 20; i++) ctx.lineTo(x + (w * i) / 20, y + rnd() * jag);
    for (let i = 20; i >= 0; i--) ctx.lineTo(x + (w * i) / 20, y + h - rnd() * jag);
    ctx.closePath();
  }

  // ---------- ลายใหญ่บนพื้นหลัง (ต่างกันตามธีม) ----------
  function drawMotif(ctx, kind, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const w = r * 0.18;
    if (kind === 'flake') {
      ctx.lineWidth = w;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.66); ctx.lineTo(-r * 0.24, -r * 0.9);
        ctx.moveTo(0, -r * 0.66); ctx.lineTo(r * 0.24, -r * 0.9);
        ctx.moveTo(0, -r * 0.38); ctx.lineTo(-r * 0.19, -r * 0.57);
        ctx.moveTo(0, -r * 0.38); ctx.lineTo(r * 0.19, -r * 0.57);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
    } else if (kind === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.42 : r;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'gear') {
      ctx.beginPath();
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2, rr = (i % 4 < 2) ? r : r * 0.78;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
    } else if (kind === 'paw') {
      ctx.beginPath(); ctx.ellipse(0, r * 0.3, r * 0.5, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      [[-0.6, -0.2], [-0.22, -0.6], [0.22, -0.6], [0.6, -0.2]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px * r, py * r, r * 0.22, 0, Math.PI * 2); ctx.fill();
      });
    } else if (kind === 'petal') {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.5, r * 0.3, r * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate((Math.PI * 2) / 5);
      }
    } else if (kind === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.8);
      ctx.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.45);
      ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.1, 0, r * 0.8);
      ctx.fill();
    } else if (kind === 'bow') {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.4, -r * 0.7, -r * 1.1, -r * 0.6, -r, 0);
      ctx.bezierCurveTo(-r * 1.1, r * 0.5, -r * 0.4, r * 0.4, 0, 0);
      ctx.bezierCurveTo(r * 0.4, -r * 0.7, r * 1.1, -r * 0.6, r, 0);
      ctx.bezierCurveTo(r * 1.1, r * 0.5, r * 0.4, r * 0.4, 0, 0);
      ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = w; ctx.beginPath();
      ctx.moveTo(-r * 0.1, r * 0.1); ctx.lineTo(-r * 0.4, r * 0.9);
      ctx.moveTo(r * 0.1, r * 0.1); ctx.lineTo(r * 0.4, r * 0.9); ctx.stroke();
    } else if (kind === 'note') {
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.ellipse(-r * 0.45, r * 0.55, r * 0.3, r * 0.22, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.35, r * 0.3, r * 0.22, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.5); ctx.lineTo(-r * 0.2, -r * 0.7); ctx.lineTo(r * 0.8, -r * 0.95); ctx.lineTo(r * 0.8, r * 0.3); ctx.stroke();
    }
    ctx.restore();
  }

  // เทปวาชิลายทาง
  function washi(ctx, x, y, w, h, angle, colors) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
    ctx.clip();
    const step = 16;
    for (let i = -w; i < w * 2; i += step) {
      ctx.fillStyle = colors[(i / step) & 1 ? 1 : 0];
      ctx.beginPath();
      ctx.moveTo(-w / 2 + i, -h / 2);
      ctx.lineTo(-w / 2 + i + step, -h / 2);
      ctx.lineTo(-w / 2 + i + step - h, h / 2);
      ctx.lineTo(-w / 2 + i - h, h / 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- พื้นหลัง ----------
  function drawBackground(ctx, T) {
    ctx.fillStyle = T.bg;
    ctx.fillRect(0, 0, W, H);

    // ลายตารางสมุด
    ctx.strokeStyle = T.grid;
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // เศษกระดาษฉีกซ้อนกัน
    const rnd = seeded(2912);
    const scraps = [
      [-60, 330, 520, 260, -0.08], [620, 360, 520, 240, 0.06],
      [-40, 1080, 460, 300, 0.05], [640, 1020, 500, 280, -0.05],
      [120, 1720, 900, 260, 0.03], [-80, -40, 600, 230, -0.04],
      [700, 640, 420, 200, 0.07], [-60, 1400, 380, 220, -0.06],
    ];
    scraps.forEach(([x, y, w, h, a], i) => {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(a);
      tornRect(ctx, -w / 2, -h / 2, w, h, rnd, 14);
      ctx.fillStyle = T.scraps[i % T.scraps.length];
      ctx.fill();
      ctx.restore();
    });

    // ลายใหญ่ประจำธีม (เกล็ดหิมะ/ดาว/เฟือง/...)
    ctx.save();
    ctx.shadowColor = 'rgba(26, 45, 68, 0.18)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    drawMotif(ctx, T.motif, 990, 70, 120, T.motifColor);
    drawMotif(ctx, T.motif, 70, 1860, 110, T.motifColor);
    drawMotif(ctx, T.motif, 1030, 1420, 60, T.motifColor);
    ctx.restore();
  }

  // ---------- หัวภาพ: คำตัวอักษรตัดแปะ + แถบข้อความ ----------
  function drawHeader(ctx, T, word, strip) {
    const rnd = seeded(77);
    const letters = word.split('');
    const size = 150;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';

    const widths = letters.map((ch, i) => {
      ctx.font = `400 ${size}px ${T.papers[(i + 2) % T.papers.length][2]}`;
      return ctx.measureText(ch).width + 34;
    });
    let x = W / 2 - widths.reduce((a, b) => a + b, 0) / 2 + 30;

    letters.forEach((ch, i) => {
      const [bg, fg, font] = T.papers[(i + 2) % T.papers.length];
      const w = widths[i], h = size + 36;
      const cy = 200 + (rnd() * 24 - 12);
      ctx.save();
      ctx.translate(x + w / 2, cy);
      ctx.rotate((rnd() * 14 - 7) * Math.PI / 180);
      paperShadow(ctx, true);
      ctx.fillStyle = bg;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      paperShadow(ctx, false);
      ctx.font = `400 ${size}px ${font}`;
      ctx.fillStyle = fg;
      ctx.fillText(ch, 0, h / 2 - 34);
      ctx.restore();
      x += w - 6;
    });

    // แถบกระดาษฉีกใต้ชื่อ
    ctx.save();
    ctx.translate(W / 2 + 120, 358);
    ctx.rotate(-0.04);
    ctx.font = `400 56px ${HEAD}`;
    const sw = Math.max(460, ctx.measureText(strip).width + 80);
    paperShadow(ctx, true);
    tornRect(ctx, -sw / 2, -46, sw, 92, seeded(5), 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    paperShadow(ctx, false);
    ctx.fillStyle = T.ink;
    ctx.textBaseline = 'middle';
    ctx.fillText(strip, 0, 4);
    ctx.restore();
  }

  // ---------- โพลารอยด์ 1 ใบ ----------
  const BIG = { pw: 470, ph: 430, pad: 22, photoH: 332, font: 32, tape: 150 };
  const SMALL = { pw: 312, ph: 300, pad: 14, photoH: 228, font: 28, tape: 110 };
  function drawPolaroid(ctx, T, img, cx, cy, angle, caption, tapeColors, D = BIG) {
    const { pw, ph, pad, photoH } = D;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    paperShadow(ctx, true);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    paperShadow(ctx, false);

    const px = -pw / 2 + pad, py = -ph / 2 + pad, pwid = pw - pad * 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pwid, photoH);
    ctx.clip();
    if (img) {
      drawCover(ctx, img, px, py, pwid, photoH);
    } else {
      // ช่องว่าง (ยังไม่ได้เลือกรูป) → ลายประจำธีมแทน
      ctx.fillStyle = T.scraps[3 % T.scraps.length];
      ctx.globalAlpha = 0.35;
      ctx.fillRect(px, py, pwid, photoH);
      ctx.globalAlpha = 1;
      drawMotif(ctx, T.motif, 0, py + photoH / 2, photoH * 0.22, '#ffffff');
    }
    ctx.restore();

    ctx.font = `400 ${D.font}px ${HAND}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption, 0, ph / 2 - (ph - pad - photoH) / 2 + 2, pwid);

    washi(ctx, 0, -ph / 2, D.tape, 40, -0.07, tapeColors);
    ctx.restore();
  }

  // ---------- แถบอวยพรล่างสุด (กระดาษแข็งเย็บขอบ) ----------
  function drawBanner(ctx, T, cx, cy, angle, sub) {
    const pw = 800, ph = 124;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    paperShadow(ctx, true);
    ctx.fillStyle = T.banner;
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    paperShadow(ctx, false);

    ctx.setLineDash([18, 12]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 5;
    ctx.strokeRect(-pw / 2 + 16, -ph / 2 + 16, pw - 32, ph - 32);
    ctx.setLineDash([]);

    drawMotif(ctx, T.motif === 'bow' || T.motif === 'gear' ? 'star' : T.motif, -pw / 2 + 62, 0, 30, T.bannerText);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = T.bannerText;
    ctx.font = `400 54px ${CUT}`;
    ctx.fillText('Happy Birthday', -75, 2, 380);
    ctx.font = `400 34px ${HAND}`;
    ctx.fillStyle = T.bannerSub;
    ctx.fillText(sub, 255, 4, 190);
    ctx.restore();
  }

  // ---------- สติกเกอร์ ----------
  async function drawSticker(ctx, name, cx, cy, width, angle) {
    const img = await Collage.stickerImage(name, width * 2);
    if (!img) return;
    const h = (width * img.naturalHeight) / img.naturalWidth;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    paperShadow(ctx, true);
    ctx.drawImage(img, -width / 2, -h / 2, width, h);
    ctx.restore();
  }

  async function loadFonts() {
    try {
      await Promise.all([
        document.fonts.load(`400 40px Pattaya`), document.fonts.load(`400 40px Sriracha`),
        document.fonts.load(`600 40px Kodchasan`), document.fonts.load(`400 40px Chonburi`),
        document.fonts.load(`400 40px "Abril Fatface"`),
      ]);
    } catch (e) {}
  }

  function newCanvas() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    return canvas;
  }

  async function photoImage(key) {
    const p = await DB.getPhoto(key);
    if (!p) return null;
    URL.revokeObjectURL(p.url);
    return loadImage(p.blob);
  }

  // ---------- อัลบั้มเควส 6 รูป ----------
  async function render(key = themeKey) {
    const T = THEMES[key] || THEMES.winter;
    await loadFonts();
    const canvas = newCanvas();
    const ctx = canvas.getContext('2d');
    drawBackground(ctx, T);
    drawHeader(ctx, T, 'Winter', '29.12.2026');

    // 6 ช่อง (2 คอลัมน์ × 3 แถว) เอียงสลับซ้ายขวา + แถบอวยพรล่างสุด
    const cols = [282, 798];
    const rows = [645, 1100, 1555];
    const angles = [-0.05, 0.04, 0.035, -0.045, -0.03, 0.05];

    drawBanner(ctx, T, W / 2, 1840, -0.015, `ครบ ${QUESTS.length} รูปแล้ว`);
    for (let i = 0; i < QUESTS.length && i < 6; i++) {
      const q = QUESTS[i];
      const img = await photoImage(q.id);
      drawPolaroid(ctx, T, img, cols[i % 2], rows[Math.floor(i / 2)], angles[i], `${i + 1}. ${q.title}`, T.tapes[i % T.tapes.length]);
    }

    // สติกเกอร์แปะตามมุม (ไม่บังรูป)
    const SPOTS = [
      [120, 330, 200, -0.14], [950, 400, 170, 0.22], [545, 875, 100, 0.25],
      [545, 1330, 110, -0.2], [1010, 1330, 120, 0.16], [60, 875, 90, -0.25],
      [60, 1330, 100, -0.2], [1000, 1850, 150, 0.12], [545, 1785, 70, 0],
    ];
    for (let i = 0; i < SPOTS.length; i++) {
      const [x, y, w, a] = SPOTS[i];
      await drawSticker(ctx, T.stickers[i % T.stickers.length], x, y, w, a);
    }
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  // ---------- อัลบั้มพิเศษ 12 เดือน ----------
  async function renderMonths(key = themeKey) {
    const T = THEMES[key] || THEMES.winter;
    await loadFonts();
    const canvas = newCanvas();
    const ctx = canvas.getContext('2d');
    drawBackground(ctx, T);
    drawHeader(ctx, T, '2026', '12 เดือนของ Winter');

    // 12 ช่อง (3 คอลัมน์ × 4 แถว)
    const cols = [195, 540, 885];
    const rows = [620, 935, 1250, 1565];
    drawBanner(ctx, T, W / 2, 1840, -0.015, 'ปีนี้ของ Winter');
    const rnd = seeded(1229);
    for (let i = 0; i < 12; i++) {
      const img = await photoImage(monthKey(i));
      const angle = (rnd() * 0.1 - 0.05);
      drawPolaroid(ctx, T, img, cols[i % 3], rows[Math.floor(i / 3)], angle, MONTHS[i], T.tapes[i % T.tapes.length], SMALL);
    }

    // สติกเกอร์: มุมบน มุมล่าง และตามช่องว่างระหว่างแถว
    const SPOTS = [
      [120, 330, 190, -0.14], [960, 410, 150, 0.22], [1000, 1850, 150, 0.12],
      [367, 1092, 80, 0.2], [712, 1407, 80, -0.2], [367, 1722, 64, 0], [712, 777, 70, 0.1],
    ];
    for (let i = 0; i < SPOTS.length; i++) {
      const [x, y, w, a] = SPOTS[i];
      await drawSticker(ctx, T.stickers[i % T.stickers.length], x, y, w, a);
    }
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  // ---------- ตัวเลือกธีม (ปุ่มกลมๆ เลื่อนซ้ายขวา) ----------
  const pickers = [];
  function buildPicker(container, onPick) {
    container.innerHTML = '';
    THEME_ORDER.forEach((k) => {
      const T = THEMES[k];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-chip';
      b.dataset.theme = k;
      b.setAttribute('role', 'radio');
      b.innerHTML = `<span class="dots"><i style="background:${T.bg}"></i><i style="background:${T.banner}"></i><i style="background:${T.scraps[0]}"></i></span>${T.name}`;
      b.addEventListener('click', () => onPick(k));
      container.appendChild(b);
    });
    pickers.push(container);
    paintPickers();
  }
  function paintPickers() {
    pickers.forEach((c) => c.querySelectorAll('.theme-chip').forEach((b) => {
      const on = b.dataset.theme === themeKey;
      b.setAttribute('aria-checked', String(on));
      // เลื่อนแถบให้เห็นธีมที่เลือกอยู่ (เลื่อนเฉพาะแนวนอน ไม่ดึงทั้งหน้า)
      if (on && c.offsetParent) c.scrollLeft = Math.max(0, b.offsetLeft - c.offsetLeft - 24);
    }));
  }
  async function setTheme(k) {
    if (!THEMES[k]) return;
    themeKey = k;
    paintPickers();
    try { await DB.set('albumTheme', k); } catch (e) {}
  }
  async function loadTheme() {
    try {
      const k = await DB.get('albumTheme');
      if (k && THEMES[k]) themeKey = k;
    } catch (e) {}
    paintPickers();
  }

  // ---------- บันทึก/แชร์ (ใช้ร่วมกันทั้งสองอัลบั้ม) ----------
  async function saveBlob(blob, url, name, tipEl) {
    if (!blob) return;
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Winter 29.12.2026' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return; // กดยกเลิกเอง
      }
    }
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    tipEl.textContent = 'ถ้ายังไม่ได้รูป กดค้างที่รูปข้างบน แล้วเลือก "เพิ่มไปยังรูปภาพ" ได้เลย';
  }

  // ---------- หน้าอัลบั้มเควส ----------
  let main = { blob: null, url: null };
  let drawToken = 0;
  async function redrawMain() {
    const token = ++drawToken;
    $('album-img').classList.add('is-busy');
    $('album-save').disabled = true;
    const blob = await render(themeKey);
    if (token !== drawToken) return; // กดเปลี่ยนธีมซ้อน → ใช้อันล่าสุด
    if (main.url) URL.revokeObjectURL(main.url);
    main = { blob, url: URL.createObjectURL(blob) };
    $('album-img').src = main.url;
    $('album-img').hidden = false;
    $('album-img').classList.remove('is-busy');
    $('album-loading').hidden = true;
    $('album-save').disabled = false;
  }

  async function show() {
    $('album-img').hidden = true;
    $('album-loading').hidden = false;
    $('album-save').disabled = true;
    showScreen('album');
    await loadTheme();
    await redrawMain();
  }

  buildPicker($('album-themes'), async (k) => { await setTheme(k); redrawMain(); });
  $('album-save').addEventListener('click', () => saveBlob(main.blob, main.url, `Winter-29-12-2026-${themeKey}.png`, $('album-tip')));

  // ---------- หน้าอัลบั้ม 12 เดือน ----------
  let months = { blob: null, url: null };
  const thumbs = [];      // URL รูปย่อในช่องเลือก (คืนหน่วยความจำตอนเปลี่ยน)
  let picking = -1;       // ช่องเดือนที่กำลังเลือกรูป

  function buildMonthGrid() {
    const grid = $('month-grid');
    grid.innerHTML = '';
    MONTHS_SHORT.forEach((m, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'month-slot';
      b.style.setProperty('--r', ((i * 37) % 7 - 3) * 0.8 + 'deg');
      b.setAttribute('aria-label', `เลือกรูปเดือน${MONTHS[i]}`);
      b.innerHTML = `<span class="ph"></span><span class="mname">${m}</span>`;
      // ต้องเปิด input จากนิ้วโดยตรง iOS ถึงยอม
      b.addEventListener('click', () => { picking = i; $('month-file').click(); });
      li.appendChild(b);
      grid.appendChild(li);
    });
  }

  async function paintSlot(i) {
    const slot = $('month-grid').children[i].querySelector('.ph');
    if (thumbs[i]) { URL.revokeObjectURL(thumbs[i]); thumbs[i] = null; }
    const p = await DB.getPhoto(monthKey(i));
    slot.innerHTML = '';
    if (p) {
      thumbs[i] = p.url;
      const img = document.createElement('img');
      img.src = p.url;
      img.alt = '';
      slot.appendChild(img);
    }
    return !!p;
  }

  async function paintMonths() {
    let n = 0;
    for (let i = 0; i < 12; i++) if (await paintSlot(i)) n++;
    $('month-count').textContent = `เลือกแล้ว ${n} / 12 เดือน`;
    $('month-make').disabled = n === 0;
  }

  // แปลงไฟล์จากเครื่อง → รูปย่อ (Safari หมุนรูปตาม EXIF ให้เองเมื่อใช้ <img>)
  function fileToPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        const out = await Camera.downscale(img, img.naturalWidth, img.naturalHeight, false);
        URL.revokeObjectURL(url);
        resolve({ ...out, source: 'library' });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
      img.src = url;
    });
  }

  $('month-file').addEventListener('change', async () => {
    const input = $('month-file');
    const file = input.files && input.files[0];
    input.value = '';
    if (!file || picking < 0) return;
    const i = picking;
    try {
      await DB.savePhoto(monthKey(i), await fileToPhoto(file));
      $('month-msg').textContent = '';
    } catch (e) {
      $('month-msg').textContent = 'เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ';
    }
    await paintMonths();
    $('months-result').hidden = true;
  });

  async function redrawMonths() {
    const token = ++drawToken;
    $('months-img').classList.add('is-busy');
    $('months-save').disabled = true;
    const blob = await renderMonths(themeKey);
    if (token !== drawToken) return;
    if (months.url) URL.revokeObjectURL(months.url);
    months = { blob, url: URL.createObjectURL(blob) };
    $('months-img').src = months.url;
    $('months-img').classList.remove('is-busy');
    $('months-save').disabled = false;
  }

  async function showMonths() {
    showScreen('months');
    $('months-result').hidden = true;
    $('month-msg').textContent = '';
    await loadTheme();
    await paintMonths();
  }

  buildMonthGrid();
  buildPicker($('months-themes'), async (k) => {
    await setTheme(k);
    if (!$('months-result').hidden) redrawMonths();
  });
  $('to-months').addEventListener('click', showMonths);
  $('months-back').addEventListener('click', () => show());
  $('month-make').addEventListener('click', async () => {
    $('months-result').hidden = false;
    $('months-img').removeAttribute('src');
    await redrawMonths();
    $('months-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('months-save').addEventListener('click', () => saveBlob(months.blob, months.url, `Winter-2026-12-months-${themeKey}.png`, $('months-tip')));

  return { show, render, renderMonths, THEMES };
})();
