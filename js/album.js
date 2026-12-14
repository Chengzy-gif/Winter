/* =========================================================
   album.js — วาดอัลบั้มแบบ "หน้าสมุดภาพแปะของ" จากรูป 7 เควส
   แล้วส่งออกเป็นไฟล์ PNG (1080×1920 พอดีจอมือถือ ใช้เป็นวอลเปเปอร์ได้)

   หน้าตาเดียวกับในเกม: กระดาษฟ้าน้ำแข็งลายตาราง, เศษกระดาษฉีก,
   ชื่อ Winter แบบตัวอักษรตัดแปะ, โพลารอยด์ติดเทปวาชิ, สติกเกอร์

   การบันทึกบน iPhone/iPad:
   1) ปุ่มบันทึก → เปิดเมนูแชร์ของ iOS → "บันทึกภาพ" (iOS 15 ขึ้นไป)
   2) ถ้าแชร์ไม่ได้ → ดาวน์โหลดไฟล์แทน
   3) และกดค้างที่รูปบนจอ → "เพิ่มไปยังรูปภาพ" ได้เสมอ
   ========================================================= */

const Album = (() => {
  const W = 1080, H = 1920;
  const HEAD = "'Pattaya', 'Thonburi', sans-serif";
  const HAND = "'Sriracha', 'Thonburi', sans-serif";
  const UI = "'Kodchasan', 'Thonburi', sans-serif";
  const SERIF = "'Chonburi', serif";
  const CUT = "'Abril Fatface', Georgia, serif";
  const INK = '#26406a';
  const $ = (id) => document.getElementById(id);

  let pngBlob = null;
  let pngUrl = null;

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

  // เงากระดาษที่แปะอยู่บนหน้า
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

  // เกล็ดหิมะกระดาษตัด 6 แฉก
  function snowflake(ctx, x, y, r, color, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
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
  function drawBackground(ctx) {
    ctx.fillStyle = '#d9ecf9';
    ctx.fillRect(0, 0, W, H);

    // ลายตารางสมุด
    ctx.strokeStyle = 'rgba(169, 203, 231, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // เศษกระดาษฉีกซ้อนกัน
    const rnd = seeded(2912);
    const scraps = [
      [-60, 330, 520, 260, '#7cc7e8', -0.08], [620, 360, 520, 240, '#7fdcb4', 0.06],
      [-40, 1080, 460, 300, '#f59ab8', 0.05], [640, 1020, 500, 280, '#c9de3c', -0.05],
      [120, 1720, 900, 260, '#3d63a8', 0.03], [-80, -40, 600, 230, '#fff6dc', -0.04],
      [700, 640, 420, 200, '#fff6dc', 0.07], [-60, 1400, 380, 220, '#7fdcb4', -0.06],
    ];
    for (const [x, y, w, h, c, a] of scraps) {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(a);
      tornRect(ctx, -w / 2, -h / 2, w, h, rnd, 14);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.restore();
    }

    // เกล็ดหิมะกระดาษสีขาว
    ctx.save();
    ctx.shadowColor = 'rgba(26, 45, 68, 0.18)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    snowflake(ctx, 990, 70, 120, '#ffffff', 22);
    snowflake(ctx, 70, 1860, 110, '#ffffff', 20);
    snowflake(ctx, 1030, 1420, 60, '#ffffff', 12);
    ctx.restore();
  }

  // ---------- หัวภาพ: Winter ตัวอักษรตัดแปะ + วันที่ ----------
  function drawHeader(ctx) {
    const papers = [
      ['#3d63a8', '#ffffff', CUT], ['#ffffff', INK, HEAD], ['#f59ab8', INK, SERIF],
      ['#7fdcb4', INK, HAND], ['#c9de3c', INK, CUT], ['#26406a', '#bcdcf3', UI],
    ];
    const rnd = seeded(77);
    const letters = 'Winter'.split('');
    const size = 150;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';

    // วัดความกว้างก่อน เพื่อจัดกึ่งกลาง
    const widths = letters.map((ch, i) => {
      ctx.font = `400 ${size}px ${papers[(i + 2) % papers.length][2]}`;
      return ctx.measureText(ch).width + 34;
    });
    let x = W / 2 - widths.reduce((a, b) => a + b, 0) / 2 + 30;

    letters.forEach((ch, i) => {
      const [bg, fg, font] = papers[(i + 2) % papers.length];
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

    // แถบกระดาษฉีก: วันที่
    ctx.save();
    ctx.translate(W / 2 + 120, 358);
    ctx.rotate(-0.04);
    paperShadow(ctx, true);
    tornRect(ctx, -230, -46, 460, 92, seeded(5), 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    paperShadow(ctx, false);
    ctx.font = `400 56px ${HEAD}`;
    ctx.fillStyle = INK;
    ctx.textBaseline = 'middle';
    ctx.fillText('29.12.2026', 0, 4);
    ctx.restore();
  }

  // ---------- โพลารอยด์ 1 ใบ ----------
  function drawPolaroid(ctx, img, cx, cy, angle, caption, tapeColors) {
    const pw = 430, ph = 360, pad = 20, photoH = 272;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    paperShadow(ctx, true);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    paperShadow(ctx, false);

    // รูป
    const px = -pw / 2 + pad, py = -ph / 2 + pad, pwid = pw - pad * 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pwid, photoH);
    ctx.clip();
    if (img) {
      drawCover(ctx, img, px, py, pwid, photoH);
    } else {
      // ไม่มีรูป (ไม่น่าเกิด) → วาดเกล็ดหิมะแทน
      ctx.fillStyle = '#bcdcf3';
      ctx.fillRect(px, py, pwid, photoH);
      snowflake(ctx, 0, py + photoH / 2, 70, '#ffffff', 12);
    }
    ctx.restore();

    // คำบรรยายลายมือใต้รูป
    ctx.font = `400 32px ${HAND}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption, 0, ph / 2 - 34, pwid);

    // เทปวาชิที่ขอบบน
    washi(ctx, 0, -ph / 2, 150, 40, -0.07, tapeColors);
    ctx.restore();
  }

  // ---------- ช่องที่ 8: การ์ดอวยพร (กระดาษแข็งเย็บขอบ) ----------
  function drawWishCard(ctx, cx, cy, angle) {
    const pw = 430, ph = 360;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    paperShadow(ctx, true);
    ctx.fillStyle = '#3d63a8';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    paperShadow(ctx, false);

    // รอยเย็บ
    ctx.setLineDash([18, 12]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 5;
    ctx.strokeRect(-pw / 2 + 20, -ph / 2 + 20, pw - 40, ph - 40);
    ctx.setLineDash([]);

    snowflake(ctx, 0, -80, 62, '#ffffff', 11);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `400 54px ${CUT}`;
    ctx.fillText('Happy Birthday', 0, 50, pw - 60);
    ctx.font = `400 34px ${HAND}`;
    ctx.fillStyle = '#d6e45a';
    ctx.fillText('ครบ 7 รูปแล้ว', 0, 118);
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

  // ---------- วาดทั้งอัลบั้ม ----------
  async function render() {
    // รอฟอนต์โหลดก่อน (ถ้าเน็ตไม่มีก็ใช้ฟอนต์ระบบแทน)
    try {
      await Promise.all([
        document.fonts.load(`400 40px Pattaya`), document.fonts.load(`400 40px Sriracha`),
        document.fonts.load(`600 40px Kodchasan`), document.fonts.load(`400 40px Chonburi`),
        document.fonts.load(`400 40px "Abril Fatface"`),
      ]);
    } catch (e) {}

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    drawBackground(ctx);
    drawHeader(ctx);

    // ตำแหน่ง 8 ช่อง (2 คอลัมน์ × 4 แถว) เอียงสลับซ้ายขวา
    const cols = [282, 798];
    const rows = [590, 970, 1350, 1730];
    const angles = [-0.05, 0.04, 0.035, -0.045, -0.03, 0.05, 0.045, -0.035];
    const tapes = [
      ['rgba(246,179,201,0.85)', 'rgba(255,255,255,0.75)'],
      ['rgba(143,191,230,0.85)', 'rgba(230,243,252,0.8)'],
      ['rgba(214,228,90,0.8)', 'rgba(244,248,211,0.8)'],
    ];

    for (let i = 0; i < 8; i++) {
      const cx = cols[i % 2], cy = rows[Math.floor(i / 2)];
      if (i === 7) { drawWishCard(ctx, cx, cy, angles[i]); continue; }
      const q = QUESTS[i];
      const p = await DB.getPhoto(q.id);
      const img = p ? await loadImage(p.blob) : null;
      if (p) URL.revokeObjectURL(p.url);
      drawPolaroid(ctx, img, cx, cy, angles[i], `${i + 1}. ${q.title}`, tapes[i % tapes.length]);
    }

    // สติกเกอร์แปะตามมุม (ไม่บังรูป)
    await drawSticker(ctx, 'bunnyHat', 120, 330, 200, -0.14);
    await drawSticker(ctx, 'banana', 950, 400, 190, 0.28);
    await drawSticker(ctx, 'egg', 545, 1175, 110, -0.2);
    await drawSticker(ctx, 'star', 545, 805, 100, 0.25);
    await drawSticker(ctx, 'bunny', 1000, 1870, 150, 0.12);
    await drawSticker(ctx, 'soda', 1000, 980, 120, 0.16);
    await drawSticker(ctx, 'cherry', 70, 1560, 100, -0.2);
    await drawSticker(ctx, 'heart', 60, 820, 90, -0.25);
    await drawSticker(ctx, 'sparkle', 545, 1530, 70, 0);

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  // ---------- หน้าอัลบั้ม ----------
  async function show() {
    $('album-img').hidden = true;
    $('album-loading').hidden = false;
    $('album-save').disabled = true;
    showScreen('album');

    pngBlob = await render();
    if (pngUrl) URL.revokeObjectURL(pngUrl);
    pngUrl = URL.createObjectURL(pngBlob);
    $('album-img').src = pngUrl;
    $('album-img').hidden = false;
    $('album-loading').hidden = true;
    $('album-save').disabled = false;
  }

  // ปุ่มบันทึก: ลองเมนูแชร์ของ iOS ก่อน (มีปุ่ม "บันทึกภาพ") ไม่ได้ค่อยดาวน์โหลด
  async function save() {
    if (!pngBlob) return;
    const file = new File([pngBlob], 'Winter-29-12-2026.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Winter 29.12.2026' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return; // กดยกเลิกเอง
      }
    }
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    $('album-tip').textContent = 'ถ้ายังไม่ได้รูป กดค้างที่รูปข้างบน แล้วเลือก "เพิ่มไปยังรูปภาพ" ได้เลย';
  }

  $('album-save').addEventListener('click', save);

  return { show, render };
})();
