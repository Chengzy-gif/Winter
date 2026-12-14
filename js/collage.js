/* =========================================================
   collage.js — ของตกแต่งแบบ "สมุดภาพแปะของ" ที่วาดด้วยโค้ดทั้งหมด

   ใน HTML ใส่ attribute ไว้ แล้วไฟล์นี้จะเติมของให้:
   - data-stk="hamster|hamsterHat|egg|star|..."  สติกเกอร์ (ออกแบบใหม่เอง)
                                                 ใส่สีเองได้: data-stk="star@#ff5aa8"
   - data-burst="<เลขสุ่ม>" data-fill="#สี"       ดาวระเบิดกระดาษ
   - data-flake="#สี"                            เกล็ดหิมะกระดาษตัด
   - data-cut="ข้อความ"                           ตัวอักษรตัดแปะ (ตัวละสี ตัวละกระดาษ)
   - class="torn"                                ขอบกระดาษฉีก
   ========================================================= */

const Collage = (() => {
  // สุ่มแบบคงที่: ได้รูปทรงเดิมทุกครั้งที่เปิด
  const rng = (seed) => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  // ขอบกระดาษฉีก (ใช้กับ clip-path)
  function tornPolygon(r, j = 9) {
    const top = [], bot = [], lft = [], rgt = [];
    for (let x = 0; x <= 100; x += 5) top.push(`${x}% ${(r() * j).toFixed(1)}%`);
    for (let y = 10; y <= 90; y += 10) rgt.push(`${(100 - r() * 3).toFixed(1)}% ${y}%`);
    for (let x = 100; x >= 0; x -= 5) bot.push(`${x}% ${(100 - j + r() * j).toFixed(1)}%`);
    for (let y = 90; y >= 10; y -= 10) lft.push(`${(r() * 3).toFixed(1)}% ${y}%`);
    return `polygon(${top.concat(rgt, bot, lft).join(',')})`;
  }

  // ดาวระเบิดขอบเส้นประ
  function burstSvg(seed, fill) {
    const r = rng(seed), n = 15, pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 ? 48 * (0.82 + r() * 0.3) : 96 * (0.74 + r() * 0.28);
      pts.push((100 + Math.cos(a) * rad).toFixed(1) + ',' + (100 + Math.sin(a) * rad).toFixed(1));
    }
    return `<svg viewBox="0 0 200 200"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="#26406a" stroke-width="1.4" stroke-linejoin="round" stroke-dasharray="4 3"/></svg>`;
  }

  // เกล็ดหิมะกระดาษตัด 6 แฉก
  function flakeSvg(color, sw) {
    const arm = 'M50 50V8M50 22l-10-10M50 22l10-10M50 34l-8-8M50 34l8-8';
    let g = '';
    for (let i = 0; i < 6; i++) g += `<path transform="rotate(${i * 60} 50 50)" d="${arm}"/>`;
    return `<svg viewBox="0 0 100 100"><g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${g}</g><circle cx="50" cy="50" r="${sw}" fill="${color}"/></svg>`;
  }

  // ---------- สติกเกอร์ ----------
  const OUTLINE = 'stroke="#fff" stroke-width="13" stroke-linejoin="round"';
  // แฮมสเตอร์กลมๆ หน้าตาน่ารัก
  const hamsterBody = `<circle cx="36" cy="32" r="15"/><circle cx="104" cy="32" r="15"/>
    <path d="M70 22C108 22 130 50 130 80C130 112 104 126 70 126C36 126 10 112 10 80C10 50 32 22 70 22Z"/>`;
  const hamster = (hat) => `<svg viewBox="0 0 140 132">
    <g ${OUTLINE}>${hamsterBody}${hat ? '<path d="M70 0L54 36H86Z"/>' : ''}</g>
    <g fill="#f2b878" stroke="#c98a4a" stroke-width="2.6" stroke-linejoin="round">${hamsterBody}</g>
    <circle cx="36" cy="32" r="8" fill="#f6c7c7"/><circle cx="104" cy="32" r="8" fill="#f6c7c7"/>
    <path d="M70 50C100 50 116 72 116 92C116 114 96 122 70 122C44 122 24 114 24 92C24 72 40 50 70 50Z" fill="#fff4e2"/>
    <ellipse cx="42" cy="84" rx="9" ry="5.5" fill="#f6a9b8" opacity=".8"/><ellipse cx="98" cy="84" rx="9" ry="5.5" fill="#f6a9b8" opacity=".8"/>
    <circle cx="53" cy="70" r="6" fill="#3b2a22"/><circle cx="87" cy="70" r="6" fill="#3b2a22"/>
    <circle cx="55" cy="68" r="2" fill="#fff"/><circle cx="89" cy="68" r="2" fill="#fff"/>
    <path d="M66 77H74L70 82Z" fill="#e98a9c" stroke="#e98a9c" stroke-width="2" stroke-linejoin="round"/>
    <path d="M62 86Q66 91 70 86Q74 91 78 86" fill="none" stroke="#3b2a22" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="50" cy="124" rx="11" ry="6" fill="#f6c7c7" stroke="#e0a2a2" stroke-width="1.6"/>
    <ellipse cx="90" cy="124" rx="11" ry="6" fill="#f6c7c7" stroke="#e0a2a2" stroke-width="1.6"/>
    ${hat ? `<path d="M70 2L54 38H86Z" fill="#d6e45a" stroke="#9aab2c" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="66" cy="26" r="2.6" fill="#fff"/><circle cx="75" cy="33" r="2.6" fill="#fff"/><circle cx="70" cy="15" r="2.2" fill="#fff"/>
      <circle cx="70" cy="3" r="6" fill="#f3a9c2" stroke="#fff" stroke-width="2"/>` : ''}
  </svg>`;

  const starPts = (() => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 22 : 48;
      p.push((60 + Math.cos(a) * rr).toFixed(1) + ',' + (62 + Math.sin(a) * rr).toFixed(1));
    }
    return p.join(' ');
  })();

  // แก้วครีมโซดา (โซดาเขียวมินต์ + ไอศกรีมวานิลลา + เชอร์รี่) ออกแบบเอง
  const sodaShapes = `<path d="M24 66H96L88 150C87 158 80 163 72 163H48C40 163 33 158 32 150Z"/>
    <path d="M26 68C22 46 42 32 60 34C80 32 98 46 94 68C90 74 84 66 80 72C76 78 70 68 64 74C58 80 52 68 46 74C40 78 34 68 26 68Z"/>
    <circle cx="58" cy="26" r="10"/><path d="M80 2L88 6L72 70L66 68Z"/>`;
  const soda = `<svg viewBox="0 0 120 170">
    <g ${OUTLINE}>${sodaShapes}</g>
    <path d="M80 2L88 6L72 70L66 68Z" fill="#fff"/>
    <path d="M82 3L86 5M79 15L84 17M76 28L81 30M73 41L78 43M70 54L75 56" stroke="#f05a77" stroke-width="5" stroke-linecap="round"/>
    <path d="M24 66H96L88 150C87 158 80 163 72 163H48C40 163 33 158 32 150Z" fill="#7fdcb4" stroke="#3fae86" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M30 80H90" stroke="#b8f0d6" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M36 90L40 146" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    <circle cx="78" cy="140" r="4" fill="#fff" opacity=".8"/><circle cx="84" cy="122" r="2.6" fill="#fff" opacity=".8"/><circle cx="46" cy="150" r="3" fill="#fff" opacity=".8"/>
    <path d="M26 68C22 46 42 32 60 34C80 32 98 46 94 68C90 74 84 66 80 72C76 78 70 68 64 74C58 80 52 68 46 74C40 78 34 68 26 68Z" fill="#fff8e4" stroke="#e8d5a6" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="58" cy="26" r="10" fill="#f05a77"/><circle cx="54.5" cy="22.5" r="3" fill="#fff" opacity=".8"/>
    <path d="M60 17C62 10 66 6 72 4" fill="none" stroke="#4f7a3a" stroke-width="2.6" stroke-linecap="round"/></svg>`;

  const cherry = `<svg viewBox="0 0 110 110">
    <g ${OUTLINE}><circle cx="34" cy="78" r="20"/><circle cx="76" cy="84" r="20"/><path d="M34 60C40 36 54 20 66 10M76 66C72 44 68 26 66 10"/><path d="M66 10C80 4 96 10 100 22C86 26 72 22 66 10Z"/></g>
    <path d="M34 60C40 36 54 20 66 10M76 66C72 44 68 26 66 10" fill="none" stroke="#4f7a3a" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M66 10C80 4 96 10 100 22C86 26 72 22 66 10Z" fill="#8bc34a" stroke="#4f7a3a" stroke-width="2"/>
    <circle cx="34" cy="78" r="20" fill="#f05a77"/><circle cx="76" cy="84" r="20" fill="#e8405f"/>
    <circle cx="27" cy="70" r="5" fill="#fff" opacity=".75"/><circle cx="69" cy="76" r="5" fill="#fff" opacity=".75"/></svg>`;

  const heart = `<svg viewBox="0 0 110 100">
    <path d="M55 92C20 66 6 48 8 30C10 14 24 6 36 8C46 10 52 16 55 24C58 16 64 10 74 8C86 6 100 14 102 30C104 48 90 66 55 92Z" ${OUTLINE} fill="#fff"/>
    <path d="M55 92C20 66 6 48 8 30C10 14 24 6 36 8C46 10 52 16 55 24C58 16 64 10 74 8C86 6 100 14 102 30C104 48 90 66 55 92Z" fill="#f78fb3"/>
    <path d="M24 26C26 20 32 17 38 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`;

  const sparkle = `<svg viewBox="0 0 100 100">
    <path d="M50 4C54 34 66 46 96 50C66 54 54 66 50 96C46 66 34 54 4 50C34 46 46 34 50 4Z" ${OUTLINE} fill="#fff"/>
    <path d="M50 4C54 34 66 46 96 50C66 54 54 66 50 96C46 66 34 54 4 50C34 46 46 34 50 4Z" fill="#7fdcb4"/>
    <circle cx="50" cy="50" r="6" fill="#fff"/></svg>`;

  const STICKERS = {
    soda,
    cherry,
    heart,
    sparkle,
    hamster: hamster(false),
    hamsterHat: hamster(true),
    egg: `<svg viewBox="0 0 120 106">
      <ellipse cx="60" cy="54" rx="50" ry="42" ${OUTLINE} fill="#fff"/>
      <ellipse cx="60" cy="54" rx="50" ry="42" fill="#fffdf4" stroke="#d9cba6" stroke-width="2.6"/>
      <circle cx="60" cy="54" r="24" fill="#f7b42c"/><circle cx="52" cy="45" r="6" fill="#ffd77a"/></svg>`,
    star: `<svg viewBox="0 0 120 120">
      <polygon points="${starPts}" fill="#fff" stroke="#fff" stroke-width="20" stroke-linejoin="round"/>
      <polygon points="${starPts}" fill="#d6e45a" stroke="#d6e45a" stroke-width="8" stroke-linejoin="round"/>
      <path d="M44 48l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM74 70l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/></svg>`,
  };

  // ---------- สติกเกอร์ที่เปลี่ยนสีได้ (ใช้ชื่อ "ชื่อ@#สี") ----------
  const ring = (d) => `<path d="${d}" ${OUTLINE} fill="#fff"/>`;
  const HEART_D = 'M55 92C20 66 6 48 8 30C10 14 24 6 36 8C46 10 52 16 55 24C58 16 64 10 74 8C86 6 100 14 102 30C104 48 90 66 55 92Z';
  const SPARK_D = 'M50 4C54 34 66 46 96 50C66 54 54 66 50 96C46 66 34 54 4 50C34 46 46 34 50 4Z';
  const gearPts = (() => {
    const p = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, rr = (i % 4 < 2) ? 50 : 38;
      p.push((60 + Math.cos(a) * rr).toFixed(1) + ',' + (60 + Math.sin(a) * rr).toFixed(1));
    }
    return p.join(' ');
  })();
  const PAINT = {
    star: (c = '#d6e45a') => `<svg viewBox="0 0 120 120">
      <polygon points="${starPts}" fill="#fff" stroke="#fff" stroke-width="20" stroke-linejoin="round"/>
      <polygon points="${starPts}" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M44 48l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/></svg>`,
    heart: (c = '#f78fb3') => `<svg viewBox="0 0 110 100">${ring(HEART_D)}<path d="${HEART_D}" fill="${c}"/>
      <path d="M24 26C26 20 32 17 38 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`,
    sparkle: (c = '#7fdcb4') => `<svg viewBox="0 0 100 100">${ring(SPARK_D)}<path d="${SPARK_D}" fill="${c}"/><circle cx="50" cy="50" r="6" fill="#fff"/></svg>`,
    bow: (c = '#f59ab8') => `<svg viewBox="0 0 140 100">
      <g ${OUTLINE}><path d="M70 46C50 18 16 12 12 34C8 56 40 64 70 52ZM70 46C90 18 124 12 128 34C132 56 100 64 70 52Z"/><path d="M64 52L46 94L60 90L68 58ZM76 52L94 94L80 90L72 58Z"/></g>
      <g fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linejoin="round"><path d="M70 46C50 18 16 12 12 34C8 56 40 64 70 52Z"/><path d="M70 46C90 18 124 12 128 34C132 56 100 64 70 52Z"/><path d="M64 52L46 94L60 90L68 58Z"/><path d="M76 52L94 94L80 90L72 58Z"/></g>
      <circle cx="70" cy="49" r="11" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
      <path d="M26 30C30 24 38 24 44 28" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>`,
    note: (c = '#a66bff') => `<svg viewBox="0 0 110 120">
      <g ${OUTLINE} fill="#fff"><ellipse cx="30" cy="94" rx="17" ry="12" transform="rotate(-20 30 94)"/><ellipse cx="82" cy="82" rx="17" ry="12" transform="rotate(-20 82 82)"/><path d="M42 92V22L96 8V80" fill="none"/><path d="M44 20L96 6V24L44 38Z"/></g>
      <path d="M44 92V24M96 80V10" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
      <path d="M44 20L96 6V24L44 38Z" fill="${c}"/>
      <ellipse cx="30" cy="94" rx="17" ry="12" transform="rotate(-20 30 94)" fill="${c}"/><ellipse cx="82" cy="82" rx="17" ry="12" transform="rotate(-20 82 82)" fill="${c}"/>
      <ellipse cx="25" cy="90" rx="5" ry="3" fill="#fff" opacity=".6"/></svg>`,
    gear: (c = '#c9a45c') => `<svg viewBox="0 0 120 120">
      <polygon points="${gearPts}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>
      <polygon points="${gearPts}" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="60" cy="60" r="20" fill="#f7efe0" stroke="rgba(0,0,0,.25)" stroke-width="2.4"/><circle cx="60" cy="60" r="7" fill="${c}"/></svg>`,
  };
  Object.assign(STICKERS, {
    moon: `<svg viewBox="0 0 120 120">
      <path d="M80 8C46 12 22 40 26 72C30 104 62 120 94 110C66 102 52 80 56 56C60 32 70 18 80 8Z" ${OUTLINE} fill="#fff"/>
      <path d="M80 8C46 12 22 40 26 72C30 104 62 120 94 110C66 102 52 80 56 56C60 32 70 18 80 8Z" fill="#f3d36a" stroke="#d1a93a" stroke-width="2.4"/>
      <circle cx="44" cy="56" r="5" fill="#e6bf4f"/><circle cx="50" cy="84" r="3.6" fill="#e6bf4f"/>
      <path d="M96 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff" stroke="#d1a93a" stroke-width="1.6"/></svg>`,
    cup: `<svg viewBox="0 0 130 112">
      <g ${OUTLINE}><path d="M18 34H100V62C100 86 82 100 59 100C36 100 18 86 18 62Z"/><circle cx="106" cy="54" r="15"/><ellipse cx="59" cy="102" rx="54" ry="8"/></g>
      <ellipse cx="59" cy="102" rx="54" ry="8" fill="#fff" stroke="#c9b8c0" stroke-width="2.4"/>
      <circle cx="106" cy="54" r="12" fill="none" stroke="#f6c7d6" stroke-width="6"/>
      <path d="M18 34H100V62C100 86 82 100 59 100C36 100 18 86 18 62Z" fill="#fff" stroke="#c9b8c0" stroke-width="2.4"/>
      <path d="M18 34H100V44H18Z" fill="#f6c7d6"/>
      <circle cx="40" cy="66" r="4" fill="#f6c7d6"/><circle cx="59" cy="76" r="4" fill="#f6c7d6"/><circle cx="78" cy="66" r="4" fill="#f6c7d6"/>
      <path d="M46 24C40 16 52 12 46 4M66 24C60 16 72 12 66 4" fill="none" stroke="#c9b8c0" stroke-width="3" stroke-linecap="round"/></svg>`,
    ball: `<svg viewBox="0 0 110 110">
      <circle cx="55" cy="55" r="48" ${OUTLINE} fill="#fff"/>
      <circle cx="55" cy="55" r="48" fill="#fff" stroke="#2b2b33" stroke-width="3"/>
      <path d="M55 36L73 49L66 70H44L37 49Z" fill="#2b2b33"/>
      <path d="M55 36V10M73 49L97 40M66 70L80 92M44 70L30 92M37 49L13 40" stroke="#2b2b33" stroke-width="3"/>
      <path d="M45 10L55 7L65 10L60 18H50Z M97 40L102 52L96 62L90 52Z M80 92L70 101L64 96L72 88Z M30 92L40 101L46 96L38 88Z M13 40L8 52L14 62L20 52Z" fill="#2b2b33"/></svg>`,
    rose: `<svg viewBox="0 0 110 124">
      <g ${OUTLINE}><circle cx="55" cy="46" r="38"/><path d="M55 80V120M55 100C40 92 26 96 20 106C34 112 46 108 55 100ZM55 96C70 86 86 90 92 100C78 108 64 104 55 96Z"/></g>
      <path d="M55 80V120" stroke="#4f7a3a" stroke-width="5" stroke-linecap="round"/>
      <path d="M55 100C40 92 26 96 20 106C34 112 46 108 55 100ZM55 96C70 86 86 90 92 100C78 108 64 104 55 96Z" fill="#6aa84f"/>
      <circle cx="55" cy="46" r="38" fill="#d23b5a" stroke="#9e1f35" stroke-width="2.4"/>
      <path d="M55 46C55 38 64 36 66 44C68 54 56 60 48 54C38 46 44 28 58 26C76 24 84 42 78 56C72 70 52 74 40 66" fill="none" stroke="#9e1f35" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 30C34 22 42 18 50 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/></svg>`,
    wand: `<svg viewBox="0 0 120 130">
      <g ${OUTLINE} fill="#fff"><path d="M16 120L64 62"/><polygon points="${starPts}" transform="translate(16 -8) scale(.85)"/></g>
      <path d="M16 120L64 62" stroke="#c7a6ff" stroke-width="9" stroke-linecap="round"/>
      <path d="M16 120L64 62" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/>
      <polygon points="${starPts}" transform="translate(16 -8) scale(.85)" fill="#ff9fd2" stroke="#ff9fd2" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="62" cy="38" r="6" fill="#fff"/></svg>`,
    lightstick: `<svg viewBox="0 0 80 150">
      <g ${OUTLINE}><rect x="31" y="70" width="18" height="74" rx="9"/><circle cx="40" cy="40" r="32"/></g>
      <circle cx="40" cy="40" r="32" fill="#ff8fc8" stroke="#ff5aa8" stroke-width="3"/>
      <circle cx="40" cy="40" r="22" fill="#ffd2ea"/>
      <path d="M40 24l4.5 10 11 1.2-8.2 7.4 2.3 10.8L40 47.8l-9.6 5.6 2.3-10.8-8.2-7.4 11-1.2z" fill="#fff"/>
      <rect x="31" y="70" width="18" height="74" rx="9" fill="#3a1640"/><rect x="35" y="80" width="10" height="20" rx="4" fill="#43d1f0"/></svg>`,
    crown: `<svg viewBox="0 0 130 100">
      <path d="M14 86L20 28L46 54L65 14L84 54L110 28L116 86Z" ${OUTLINE} fill="#fff"/>
      <path d="M14 86L20 28L46 54L65 14L84 54L110 28L116 86Z" fill="#f3c64a" stroke="#c99a1e" stroke-width="2.6" stroke-linejoin="round"/>
      <rect x="14" y="76" width="102" height="10" fill="#e6b437"/>
      <circle cx="65" cy="64" r="8" fill="#ff5aa8"/><circle cx="38" cy="68" r="6" fill="#43d1f0"/><circle cx="92" cy="68" r="6" fill="#43d1f0"/>
      <circle cx="20" cy="28" r="5" fill="#fff"/><circle cx="65" cy="14" r="5" fill="#fff"/><circle cx="110" cy="28" r="5" fill="#fff"/></svg>`,
    seed: `<svg viewBox="0 0 80 120">
      <path d="M40 6C62 24 70 64 58 96C52 112 28 112 22 96C10 64 18 24 40 6Z" ${OUTLINE} fill="#fff"/>
      <path d="M40 6C62 24 70 64 58 96C52 112 28 112 22 96C10 64 18 24 40 6Z" fill="#4a3b30" stroke="#2e241d" stroke-width="2.4"/>
      <path d="M40 14V104M30 30C26 56 26 80 30 100M50 30C54 56 54 80 50 100" stroke="#efe6d6" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
    paw: `<svg viewBox="0 0 110 110">
      <g ${OUTLINE}><ellipse cx="55" cy="72" rx="26" ry="22"/><circle cx="24" cy="44" r="12"/><circle cx="44" cy="24" r="12"/><circle cx="66" cy="24" r="12"/><circle cx="86" cy="44" r="12"/></g>
      <g fill="#f6a5b0"><ellipse cx="55" cy="72" rx="26" ry="22"/><circle cx="24" cy="44" r="12"/><circle cx="44" cy="24" r="12"/><circle cx="66" cy="24" r="12"/><circle cx="86" cy="44" r="12"/></g></svg>`,
  });
  // หา SVG จากชื่อ: "heart" หรือ "heart@#ff5aa8"
  function svgFor(name) {
    const [base, color] = String(name).split('@');
    if (PAINT[base]) return PAINT[base](color || undefined);
    return STICKERS[base] || '';
  }

  // ---------- ตัวอักษรตัดแปะ ----------
  const PAPERS = [
    ['#3d63a8', '#ffffff', "'Abril Fatface', Georgia, serif"],
    ['#ffffff', '#26406a', "'Pattaya', sans-serif"],
    ['#f59ab8', '#26406a', "'Chonburi', serif"],
    ['#7fdcb4', '#26406a', "'Sriracha', sans-serif"],
    ['#c9de3c', '#26406a', "'Abril Fatface', Georgia, serif"],
    ['#26406a', '#bcdcf3', "'Kodchasan', sans-serif"],
  ];
  function cutText(el, text, seed = 0, baseDelay = 0) {
    const r = rng(seed + 1);
    el.textContent = '';
    [...text].forEach((ch, i) => {
      const [bg, fg, font] = PAPERS[(i + seed) % PAPERS.length];
      const s = document.createElement('span');
      s.textContent = ch;
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = `background-color:${bg};color:${fg};font-family:${font};` +
        `--r:${(r() * 14 - 7).toFixed(1)}deg;--y:${(r() * 0.12 - 0.06).toFixed(2)}em;--d:${(baseDelay + i * 0.09).toFixed(2)}s`;
      el.appendChild(s);
    });
    el.setAttribute('aria-label', text);
  }

  // ---------- เศษกระดาษฉีกบนพื้นหลัง (อยู่ขอบจอ ไม่บังเนื้อหา) ----------
  // สีเศษกระดาษ: มินต์โซดา ฟ้า ยีนส์ ชมพูเชอร์รี่ มะนาว ครีม (สีอิ่ม ไม่ซีด)
  const SCRAPS = [
    // [left%, top%, width%, height%, สี, องศา, ลายจุด?]
    [-10, -3, 50, 15, '#7cc7e8', -6], [58, 3, 52, 12, '#7fdcb4', 5, 1], [-6, 12, 26, 9, '#fff6dc', 8],
    [-14, 28, 30, 22, '#3d63a8', 4], [86, 22, 26, 16, '#c9de3c', -8], [82, 40, 32, 22, '#f59ab8', -5, 1],
    [-12, 56, 28, 14, '#7fdcb4', -7], [-8, 68, 30, 18, '#7cc7e8', 6, 1], [84, 64, 30, 14, '#fff6dc', 6],
    [78, 76, 36, 18, '#3d63a8', -4], [6, 88, 54, 15, '#f59ab8', 3], [56, 91, 54, 13, '#7fdcb4', -6, 1],
  ];
  // สติกเกอร์เล็กๆ บนพื้นหลัง (ตามขอบจอ)
  const BG_STICKERS = [
    ['sparkle', 'left:4%;top:9%;width:min(9vw,48px);transform:rotate(-10deg)'],
    ['heart', 'right:5%;top:30%;width:min(10vw,54px);transform:rotate(14deg)'],
    ['cherry', 'left:3%;top:46%;width:min(11vw,58px);transform:rotate(-12deg)'],
    ['sparkle', 'right:3%;top:58%;width:min(8vw,42px);transform:rotate(20deg)'],
    ['heart', 'left:5%;top:80%;width:min(9vw,48px);transform:rotate(-16deg)'],
    ['soda', 'right:18%;bottom:2%;width:min(13vw,70px);transform:rotate(10deg)'],
  ];
  function buildBackground() {
    const bg = document.getElementById('paper-bg');
    if (!bg) return;
    const r = rng(41);
    SCRAPS.forEach(([x, y, w, h, c, rot, dots]) => {
      const d = document.createElement('div');
      d.className = dots ? 'scrap dots' : 'scrap';
      d.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;background-color:${c};transform:rotate(${rot}deg);clip-path:${tornPolygon(r, 5)}`;
      bg.appendChild(d);
    });
    [['right:-6%;top:1%;width:min(30vw,170px);transform:rotate(12deg)'],
     ['left:-7%;bottom:3%;width:min(26vw,150px);transform:rotate(-18deg)'],
     ['right:-5%;top:47%;width:min(18vw,100px);transform:rotate(30deg)']].forEach(([css]) => {
      const f = document.createElement('div');
      f.className = 'bg-flake';
      f.style.cssText = css;
      f.innerHTML = flakeSvg('#ffffff', 7);
      bg.appendChild(f);
    });
    BG_STICKERS.forEach(([name, css]) => {
      const s = document.createElement('div');
      s.className = 'bg-stk';
      s.style.cssText = css;
      s.innerHTML = svgFor(name);
      bg.appendChild(s);
    });
  }

  // ---------- เติมของตกแต่งทั้งหมด ----------
  function decorate(root = document) {
    root.querySelectorAll('[data-stk]').forEach((el) => { el.innerHTML = svgFor(el.dataset.stk); });
    root.querySelectorAll('[data-burst]').forEach((el) => {
      el.innerHTML = burstSvg(parseInt(el.dataset.burst, 10) || 7, el.dataset.fill || '#ffffff');
    });
    root.querySelectorAll('[data-flake]').forEach((el) => {
      el.insertAdjacentHTML('afterbegin', flakeSvg(el.dataset.flake || '#ffffff', 6.5));
    });
    root.querySelectorAll('.torn').forEach((el, k) => { el.style.clipPath = tornPolygon(rng(11 + k)); });
    root.querySelectorAll('[data-cut]').forEach((el, k) => {
      cutText(el, el.dataset.cut, k + 2, parseFloat(el.dataset.delay || 0));
    });
  }

  // เล่นจังหวะ "แปะทีละชิ้น" ทุกครั้งที่เปิดหน้า
  function play(screen) {
    screen.classList.remove('play');
    void screen.offsetWidth;
    screen.classList.add('play');
  }

  // แปลงสติกเกอร์เป็นรูป (ใช้วาดลงอัลบั้ม canvas)
  function stickerImage(name, width = 300) {
    const svg = svgFor(name);
    if (!svg) return Promise.resolve(null);
    const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const full = svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * vh) / vw)}" `);
    return new Promise((resolve) => {
      const url = URL.createObjectURL(new Blob([full], { type: 'image/svg+xml' }));
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  buildBackground();
  decorate();

  return { cutText, play, stickerImage, rng };
})();
