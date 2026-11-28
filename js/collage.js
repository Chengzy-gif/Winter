/* =========================================================
   collage.js — ของตกแต่งแบบ "สมุดภาพแปะของ" ที่วาดด้วยโค้ดทั้งหมด

   ใน HTML ใส่ attribute ไว้ แล้วไฟล์นี้จะเติมของให้:
   - data-stk="bunny|bunnyHat|egg|banana|star"  สติกเกอร์ตัวการ์ตูน (ออกแบบใหม่เอง)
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
  const face = (x, y, s = 1) => `
    <ellipse cx="${x - 8 * s}" cy="${y}" rx="${2.6 * s}" ry="${3.6 * s}" fill="#2b3d59"/>
    <ellipse cx="${x + 8 * s}" cy="${y}" rx="${2.6 * s}" ry="${3.6 * s}" fill="#2b3d59"/>
    <circle cx="${x - 7.2 * s}" cy="${y - 1.4 * s}" r="${0.9 * s}" fill="#fff"/><circle cx="${x + 8.8 * s}" cy="${y - 1.4 * s}" r="${0.9 * s}" fill="#fff"/>
    <path d="M${x - 3.5 * s} ${y + 4 * s}q${1.75 * s} ${2.4 * s} ${3.5 * s} 0q${1.75 * s} ${2.4 * s} ${3.5 * s} 0" fill="none" stroke="#2b3d59" stroke-width="${1.8 * s}" stroke-linecap="round"/>
    <ellipse cx="${x - 14 * s}" cy="${y + 5 * s}" rx="${4.5 * s}" ry="${2.8 * s}" fill="#f3a9c2" opacity=".85"/>
    <ellipse cx="${x + 14 * s}" cy="${y + 5 * s}" rx="${4.5 * s}" ry="${2.8 * s}" fill="#f3a9c2" opacity=".85"/>`;

  const bunnyBody = `<ellipse cx="48" cy="38" rx="13" ry="28" transform="rotate(-14 48 38)"/>
    <ellipse cx="92" cy="38" rx="13" ry="28" transform="rotate(14 92 38)"/>
    <path d="M70 54C112 54 128 92 124 114C120 140 98 146 70 146C42 146 20 140 16 114C12 92 28 54 70 54Z"/>`;
  const bunny = (hat) => `<svg viewBox="0 0 140 150">
    <g ${OUTLINE}>${bunnyBody}${hat ? '<path d="M70 2L54 46H86Z"/>' : ''}</g>
    <g fill="#f6fbff" stroke="#8eaed2" stroke-width="2.6" stroke-linejoin="round">${bunnyBody}</g>
    <ellipse cx="48" cy="36" rx="5.5" ry="15" transform="rotate(-14 48 36)" fill="#f3a9c2"/>
    <ellipse cx="92" cy="36" rx="5.5" ry="15" transform="rotate(14 92 36)" fill="#f3a9c2"/>
    ${hat ? `<path d="M70 4L54 48H86Z" fill="#d6e45a" stroke="#9aab2c" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="66" cy="30" r="2.6" fill="#fff"/><circle cx="75" cy="40" r="2.6" fill="#fff"/><circle cx="70" cy="18" r="2.2" fill="#fff"/>
      <circle cx="70" cy="4" r="6" fill="#f3a9c2" stroke="#fff" stroke-width="2"/>`
      : `<path d="M92 18l-12-8v16zM92 18l12-8v16z" fill="#f08db0"/><circle cx="92" cy="18" r="3.6" fill="#e0709a"/>`}
    ${face(70, 104, 1.2)}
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
    <path d="M60 17C62 10 66 6 72 4" fill="none" stroke="#4f7a3a" stroke-width="2.6" stroke-linecap="round"/>
    ${face(60, 112, 1.1)}</svg>`;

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
    bunny: bunny(false),
    bunnyHat: bunny(true),
    egg: `<svg viewBox="0 0 120 106">
      <ellipse cx="60" cy="54" rx="50" ry="42" ${OUTLINE} fill="#fff"/>
      <ellipse cx="60" cy="54" rx="50" ry="42" fill="#fffdf4" stroke="#d9cba6" stroke-width="2.6"/>
      <circle cx="60" cy="54" r="24" fill="#f7b42c"/><circle cx="52" cy="45" r="6" fill="#ffd77a"/>
      ${face(60, 54, 0.85)}</svg>`,
    banana: `<svg viewBox="0 0 140 110">
      <g ${OUTLINE}><path d="M14 22C18 70 60 100 118 82C128 79 130 69 120 69C74 75 40 56 30 20C28 11 14 11 14 22Z"/><path d="M15 22L10 6L22 4L26 20Z"/></g>
      <path d="M14 22C18 70 60 100 118 82C128 79 130 69 120 69C74 75 40 56 30 20C28 11 14 11 14 22Z" fill="#f7d64c" stroke="#c99a1e" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M15 22L10 6L22 4L26 20Z" fill="#8a6a2a"/>
      <path d="M28 36C38 62 66 78 104 76" fill="none" stroke="#e8b928" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="rotate(32 52 64)">${face(52, 62, 0.8)}</g></svg>`,
    star: `<svg viewBox="0 0 120 120">
      <polygon points="${starPts}" fill="#fff" stroke="#fff" stroke-width="20" stroke-linejoin="round"/>
      <polygon points="${starPts}" fill="#d6e45a" stroke="#d6e45a" stroke-width="8" stroke-linejoin="round"/>
      <path d="M44 48l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM74 70l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/></svg>`,
  };

  // ---------- ตัวอักษรตัดแปะ ----------
  const PAPERS = [
    ['#3d63a8', '#ffffff', "'Abril Fatface', Georgia, serif"],
    ['#ffffff', '#26406a', "'Mitr', sans-serif"],
    ['#f59ab8', '#26406a', "'Abril Fatface', Georgia, serif"],
    ['#7fdcb4', '#26406a', "'Mitr', sans-serif"],
    ['#c9de3c', '#26406a', "'Abril Fatface', Georgia, serif"],
    ['#26406a', '#bcdcf3', "'Mitr', sans-serif"],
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
      s.innerHTML = STICKERS[name];
      bg.appendChild(s);
    });
  }

  // ---------- เติมของตกแต่งทั้งหมด ----------
  function decorate(root = document) {
    root.querySelectorAll('[data-stk]').forEach((el) => { el.innerHTML = STICKERS[el.dataset.stk] || ''; });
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
    const svg = STICKERS[name];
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
