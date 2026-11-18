/* =========================================================
   album.js — วาดอัลบั้มโพลารอยด์ธีมน้ำแข็งจากรูป 7 เควส
   แล้วส่งออกเป็นไฟล์ PNG (1080×1920 พอดีจอมือถือ ใช้เป็นวอลเปเปอร์ได้)

   การบันทึกบน iPhone/iPad:
   1) ปุ่มบันทึก → เปิดเมนูแชร์ของ iOS → "บันทึกภาพ" (iOS 15 ขึ้นไป)
   2) ถ้าแชร์ไม่ได้ → ดาวน์โหลดไฟล์แทน
   3) และกดค้างที่รูปบนจอ → "เพิ่มไปยังรูปภาพ" ได้เสมอ
   ========================================================= */

const Album = (() => {
  const W = 1080, H = 1920;
  const FONT = "'Mali', 'Thonburi', sans-serif";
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

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // วาดรูปแบบ "cover" (เต็มกรอบ ตัดส่วนเกิน)
  function drawCover(ctx, img, x, y, w, h) {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / s, sh = h / s;
    const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // เกล็ดหิมะ 6 แฉก
  function snowflake(ctx, x, y, r, color, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.6); ctx.lineTo(-r * 0.25, -r * 0.85);
      ctx.moveTo(0, -r * 0.6); ctx.lineTo(r * 0.25, -r * 0.85);
      ctx.moveTo(0, -r * 0.3); ctx.lineTo(-r * 0.18, -r * 0.48);
      ctx.moveTo(0, -r * 0.3); ctx.lineTo(r * 0.18, -r * 0.48);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  // ประกายดาว 4 แฉก
  function sparkle(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
    ctx.restore();
  }

  // สุ่มแบบคงที่ (ได้ตำแหน่งเดิมทุกครั้ง ภาพจะไม่เปลี่ยนไปมา)
  function seeded(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }

  // ---------- พื้นหลัง ----------
  function drawBackground(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f2f9ff');
    g.addColorStop(0.5, '#d6ecfb');
    g.addColorStop(1, '#a9d2f2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // หิมะและประกายกระจายทั่วภาพ
    const rnd = seeded(2912);
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.35 + rnd() * 0.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(rnd() * W, rnd() * H, 2 + rnd() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 12; i++) {
      snowflake(ctx, rnd() * W, rnd() * H, 18 + rnd() * 26, 'rgba(255,255,255,0.7)', 3);
    }
    for (let i = 0; i < 16; i++) {
      sparkle(ctx, rnd() * W, rnd() * H, 8 + rnd() * 12, 'rgba(255,255,255,0.9)');
    }
  }

  // ---------- หัวภาพ: Winter + วันที่ ----------
  function drawHeader(ctx) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // ชื่อ Winter ตัวใหญ่ ไล่สีน้ำแข็ง
    ctx.font = `700 150px ${FONT}`;
    const g = ctx.createLinearGradient(0, 70, 0, 210);
    g.addColorStop(0, '#7fbde8');
    g.addColorStop(1, '#2f6fa8');
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#ffffff';
    ctx.lineJoin = 'round';
    ctx.strokeText('Winter', W / 2, 200);
    ctx.fillStyle = g;
    ctx.fillText('Winter', W / 2, 200);

    snowflake(ctx, 190, 140, 40, '#7fbde8', 6);
    snowflake(ctx, 890, 140, 40, '#7fbde8', 6);

    // วันที่
    ctx.font = `600 46px ${FONT}`;
    ctx.fillStyle = '#3d84bf';
    ctx.fillText('— 29.12.2026 —', W / 2, 262);
  }

  // ---------- โพลารอยด์ 1 ใบ ----------
  function drawPolaroid(ctx, img, cx, cy, angle, caption) {
    const pw = 430, ph = 380, pad = 20, photoH = 290;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // เงา + กระดาษขาว
    ctx.shadowColor = 'rgba(35, 71, 107, 0.25)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 10);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // รูป
    const px = -pw / 2 + pad, py = -ph / 2 + pad, pwid = pw - pad * 2;
    ctx.save();
    roundRect(ctx, px, py, pwid, photoH, 6);
    ctx.clip();
    if (img) {
      drawCover(ctx, img, px, py, pwid, photoH);
    } else {
      // ไม่มีรูป (ไม่น่าเกิด) → วาดเกล็ดหิมะแทน
      ctx.fillStyle = '#e6f2fc';
      ctx.fillRect(px, py, pwid, photoH);
      snowflake(ctx, 0, py + photoH / 2, 60, '#a9d2f2', 6);
    }
    ctx.restore();

    // คำบรรยายใต้รูป
    ctx.font = `600 30px ${FONT}`;
    ctx.fillStyle = '#23476b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption, 0, ph / 2 - 36, pwid);

    // เทปกาวใสสีฟ้าที่มุมบน
    ctx.fillStyle = 'rgba(169, 210, 242, 0.75)';
    ctx.rotate(-0.08);
    ctx.fillRect(-60, -ph / 2 - 18, 120, 36);
    ctx.restore();
  }

  // ---------- ช่องที่ 8: การ์ดอวยพร ----------
  function drawWishCard(ctx, cx, cy, angle) {
    const pw = 430, ph = 380;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.shadowColor = 'rgba(35, 71, 107, 0.25)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    const g = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#dcefff');
    ctx.fillStyle = g;
    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 10);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    snowflake(ctx, 0, -70, 70, '#7fbde8', 7);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, -70, 12, 0, Math.PI * 2); ctx.fill();
    sparkle(ctx, -120, -120, 16, '#a9d2f2');
    sparkle(ctx, 125, -30, 12, '#a9d2f2');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2f6fa8';
    ctx.font = `700 46px ${FONT}`;
    ctx.fillText('Happy Birthday', 0, 60);
    ctx.font = `600 32px ${FONT}`;
    ctx.fillStyle = '#5b7c9c';
    ctx.fillText('ครบ 7 เควสแล้ว ❄️', 0, 120);
    ctx.restore();
  }

  // ---------- วาดทั้งอัลบั้ม ----------
  async function render() {
    // รอฟอนต์ Mali โหลดก่อน (ถ้าเน็ตไม่มีก็ใช้ฟอนต์ระบบแทน)
    try { await document.fonts.load(`700 40px Mali`); await document.fonts.load(`600 40px Mali`); } catch (e) {}

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    drawBackground(ctx);
    drawHeader(ctx);

    // ตำแหน่ง 8 ช่อง (2 คอลัมน์ × 4 แถว) เอียงสลับซ้ายขวา
    const cols = [282, 798];
    const rows = [520, 900, 1280, 1660];
    const angles = [-0.05, 0.04, 0.035, -0.045, -0.03, 0.05, 0.045, -0.035];

    for (let i = 0; i < 8; i++) {
      const cx = cols[i % 2], cy = rows[Math.floor(i / 2)];
      if (i === 7) { drawWishCard(ctx, cx, cy, angles[i]); continue; }
      const q = QUESTS[i];
      const p = await DB.getPhoto(q.id);
      const img = p ? await loadImage(p.blob) : null;
      if (p) URL.revokeObjectURL(p.url);
      drawPolaroid(ctx, img, cx, cy, angles[i], `${q.icon} ${q.title}`);
    }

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
        await navigator.share({ files: [file], title: 'Winter ❄️ 29.12.2026' });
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
    $('album-tip').textContent = 'ถ้ายังไม่ได้รูป กดค้างที่รูปข้างบน แล้วเลือก "เพิ่มไปยังรูปภาพ" ได้เลย 📲';
  }

  $('album-save').addEventListener('click', save);

  return { show, render };
})();
