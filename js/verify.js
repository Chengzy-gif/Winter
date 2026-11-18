/* =========================================================
   verify.js — ตรวจรูปของเควส

   ตรวจสีฟ้า: ย่อรูปเหลือเล็กๆ แล้วนับพิกเซลทีละจุด
   - แปลงสีเป็น HSV (เฉดสี / ความสด / ความสว่าง)
   - นับว่าเป็น "ฟ้า" ถ้าเฉดสีอยู่ช่วงฟ้า-น้ำเงิน และไม่ซีด/ไม่มืดเกินไป
   - ผ่านถ้าสัดส่วนพิกเซลฟ้า >= BLUE_MIN_RATIO
   ========================================================= */

const Verify = (() => {
  // ปรับความยากได้ตรงนี้
  const BLUE_HUE_MIN = 185;     // องศา (ฟ้าอมเขียว)
  const BLUE_HUE_MAX = 255;     // องศา (น้ำเงินอมม่วง)
  const MIN_SATURATION = 0.2;   // ต่ำกว่านี้ = สีเทา/ขาว
  const MIN_VALUE = 0.15;       // ต่ำกว่านี้ = มืดเกินไป
  const BLUE_MIN_RATIO = 0.12;  // ต้องมีสีฟ้าอย่างน้อย 12% ของรูป
  const SAMPLE = 80;            // ย่อเหลือด้านละ ~80 พิกเซลก่อนนับ (เร็ว)

  // โหลด Blob เป็นรูป
  function loadImage(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
      img.src = url;
    });
  }

  // คืนค่าสัดส่วนพิกเซลสีฟ้า (0..1)
  async function blueRatio(blob) {
    const img = await loadImage(blob);
    const scale = SAMPLE / Math.max(img.naturalWidth, img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    let blue = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const v = max;
      const s = max === 0 ? 0 : (max - min) / max;
      if (v < MIN_VALUE || s < MIN_SATURATION || max === min) continue;
      // คำนวณเฉดสี (hue) เป็นองศา 0-360
      let hue;
      if (max === r) hue = 60 * (((g - b) / (max - min)) % 6);
      else if (max === g) hue = 60 * ((b - r) / (max - min) + 2);
      else hue = 60 * ((r - g) / (max - min) + 4);
      if (hue < 0) hue += 360;
      if (hue >= BLUE_HUE_MIN && hue <= BLUE_HUE_MAX) blue++;
    }
    return blue / (w * h);
  }

  // ตรวจรูปตามชนิดเควส → { pass, detail }
  async function check(quest, photo) {
    if (quest.check === 'blue') {
      try {
        const ratio = await blueRatio(photo.blob);
        const pct = Math.round(ratio * 100);
        return { pass: ratio >= BLUE_MIN_RATIO, detail: `เจอสีฟ้า ${pct}%` };
      } catch (e) {
        return { pass: false, detail: 'อ่านรูปไม่ได้' };
      }
    }
    if (quest.check === 'selfie') {
      // กล้องสด: ต้องเป็นกล้องหน้า
      // ถ้าใช้ทางสำรอง (กล้องระบบ/อัลบั้ม) เช็กไม่ได้ว่ากล้องไหน → ให้ผ่าน กันทางตัน
      if (photo.source !== 'camera') return { pass: true, detail: '' };
      return { pass: !!photo.front, detail: '' };
    }
    return { pass: true, detail: '' };
  }

  return { check, blueRatio };
})();
