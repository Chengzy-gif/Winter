/* =========================================================
   game.js — ตัวเกมเควสถ่ายรูป 7 เควส

   ความคืบหน้าเก็บใน IndexedDB (key 'progress'):
   {
     done:    { q1: true, ... }   เควสที่ผ่านแล้ว (รวมที่ข้าม)
     skipped: { q1: true }        เควสที่กดข้าม
     fails:   { q1: 2 }           จำนวนครั้งที่ตรวจไม่ผ่าน
   }
   รูปของแต่ละเควสเก็บใน DB ด้วย key = id เควส (q1..q7)
   เควสต้องทำตามลำดับ: ผ่านเควสก่อนหน้า ถึงจะเปิดเควสถัดไป
   ========================================================= */

const Game = (() => {
  const $ = (id) => document.getElementById(id);
  const HINT_AFTER = 2; // พลาดครบ 2 ครั้ง → โชว์คำใบ้
  const SKIP_AFTER = 3; // พลาดครบ 3 ครั้ง → โชว์ปุ่มข้าม

  let progress = { done: {}, skipped: {}, fails: {} };
  let current = null;  // เควสที่เปิดอยู่
  let urls = [];       // URL รูปที่สร้างไว้ (คืนหน่วยความจำตอนวาดใหม่)

  const save = () => DB.set('progress', progress);
  const doneCount = () => QUESTS.filter((q) => progress.done[q.id]).length;
  // เควสแรกที่ยังไม่ผ่าน = เควสที่เล่นได้ตอนนี้
  const nextQuest = () => QUESTS.find((q) => !progress.done[q.id]) || null;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function freeUrls() {
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
  }

  // ---------- หน้ารวมเควส ----------
  async function renderList() {
    freeUrls();
    const n = doneCount();
    $('progress-fill').style.width = (n / QUESTS.length) * 100 + '%';
    $('progress-text').textContent = `ผ่านแล้ว ${n} / ${QUESTS.length}`;
    $('list-msg').textContent = '';
    $('to-album').hidden = n < QUESTS.length; // ครบแล้วโชว์ปุ่มกลับไปอัลบั้ม

    const list = $('quest-list');
    list.innerHTML = '';
    const playable = nextQuest();

    for (const [i, q] of QUESTS.entries()) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = 'quest-tile';
      const done = progress.done[q.id];
      const isNext = playable && playable.id === q.id;

      let thumb = `<span class="tile-icon">${done || isNext ? q.icon : '🔒'}</span>`;
      if (done) {
        const p = await DB.getPhoto(q.id);
        if (p) { urls.push(p.url); thumb = `<img class="tile-thumb" src="${p.url}" alt="">`; }
      }
      const status = done ? (progress.skipped[q.id] ? 'ข้ามแล้ว' : 'ผ่านแล้ว ✓') : isNext ? 'เล่นได้เลย!' : 'ยังล็อกอยู่';
      btn.innerHTML = `${thumb}<span class="tile-text"><b>${i + 1}. ${done || isNext ? q.title : '???'}</b><small>${status}</small></span>`;
      btn.classList.toggle('is-done', !!done);
      btn.classList.toggle('is-next', !!isNext);
      btn.classList.toggle('is-locked', !done && !isNext);

      btn.addEventListener('click', () => {
        if (done || isNext) return openQuest(q);
        // เควสที่ยังล็อก → สั่นนิดนึง + แซว
        btn.classList.remove('shake');
        void btn.offsetWidth; // รีสตาร์ทแอนิเมชัน
        btn.classList.add('shake');
        $('list-msg').textContent = 'ทำเควสก่อนหน้าให้ผ่านก่อนน้า 😝';
      });
      li.appendChild(btn);
      list.appendChild(li);
    }
  }

  // ครบทุกเควส → ไปหน้าอัลบั้ม, ยังไม่ครบ → หน้ารวมเควส
  async function showList() {
    if (doneCount() === QUESTS.length) return Album.show();
    await renderList();
    showScreen('game');
  }

  // ---------- หน้าเควสเดี่ยว ----------
  async function openQuest(q) {
    current = q;
    const idx = QUESTS.indexOf(q);
    $('quest-icon').textContent = q.icon;
    $('quest-num').textContent = `เควสที่ ${idx + 1} / ${QUESTS.length}`;
    $('quest-title').textContent = q.title;
    $('quest-text').textContent = q.text;
    $('quest-result').hidden = true;

    // ถ้ามีรูปเก่า (ผ่านแล้ว หรือเคยถ่ายแต่ยังไม่ผ่าน) โชว์ไว้
    const photo = await DB.getPhoto(q.id);
    showPhoto(photo ? photo.url : null);
    if (photo) urls.push(photo.url);

    if (progress.done[q.id]) {
      setResult(progress.skipped[q.id] ? 'ข้ามเควสนี้ไปแล้ว ถ่ายใหม่ได้นะ' : 'ผ่านเควสนี้แล้ว ✓ อยากถ่ายใหม่ก็ได้', 'ok');
    }
    updateButtons();
    showScreen('quest');
  }

  function showPhoto(url) {
    const img = $('quest-photo');
    img.hidden = !url;
    if (url) img.src = url; else img.removeAttribute('src');
  }

  function setResult(text, kind) {
    const el = $('quest-result');
    el.hidden = !text;
    el.textContent = text || '';
    el.className = 'quest-result ' + (kind || '');
    // เล่นแอนิเมชันเด้งใหม่ทุกครั้ง
    void el.offsetWidth;
    el.classList.add('pop');
  }

  // ปุ่มไหนควรโชว์ ขึ้นกับสถานะเควส
  function updateButtons() {
    const q = current;
    const done = !!progress.done[q.id];
    const fails = progress.fails[q.id] || 0;
    const verified = !!q.check;

    $('quest-shoot').textContent = done ? '📸 ถ่ายใหม่' : fails ? '📸 ลองอีกครั้ง' : '📸 ถ่ายเลย';
    $('quest-shoot').classList.toggle('ghost', done);
    $('quest-next').hidden = !done;
    $('quest-next').textContent = nextQuest() ? 'เควสต่อไป ›' : 'ไปต่อ 🎉';

    const hint = $('quest-hint');
    hint.hidden = !(verified && !done && fails >= HINT_AFTER && q.hint);
    hint.textContent = q.hint || '';

    // ปุ่มข้าม: เฉพาะเควสที่มีการตรวจ และพลาดครบ 3 ครั้ง
    $('quest-skip').hidden = !(verified && !done && fails >= SKIP_AFTER);
  }

  async function shoot() {
    const q = current;
    const photo = await Camera.take({ title: q.icon + ' ' + q.title, facing: q.facing });
    if (!photo) return; // กดปิดกล้อง

    const wasDone = !!progress.done[q.id];
    const result = await Verify.check(q, photo);

    if (result.pass) {
      await DB.savePhoto(q.id, photo);
      progress.done[q.id] = true;
      delete progress.skipped[q.id];
      await save();
      const p = await DB.getPhoto(q.id);
      urls.push(p.url);
      showPhoto(p.url);
      setResult(pick(PASS_LINES) + (result.detail ? ` (${result.detail})` : ''), 'ok');
      sparkle();
      Sound.play('pass');
    } else {
      // ไม่ผ่าน: ถ้ายังไม่เคยผ่าน เก็บรูปไว้ก่อน (เผื่อกดข้าม จะได้มีรูปลงอัลบั้ม)
      // ถ้าเคยผ่านแล้ว ไม่ทับรูปดีของเดิม
      if (!wasDone) {
        await DB.savePhoto(q.id, photo);
        progress.fails[q.id] = (progress.fails[q.id] || 0) + 1;
        await save();
      }
      const lines = FAIL_LINES[q.check] || ['ยังไม่ผ่านน้า ลองใหม่!'];
      const n = progress.fails[q.id] || 1;
      const line = lines[Math.min(n - 1, lines.length - 1)];
      setResult(line + (result.detail ? ` (${result.detail})` : ''), 'bad');
      Sound.play('fail');
      shakeCard();
      if (!wasDone) {
        const p = await DB.getPhoto(q.id);
        urls.push(p.url);
        showPhoto(p.url);
      }
    }
    updateButtons();
  }

  async function skip() {
    const q = current;
    progress.done[q.id] = true;
    progress.skipped[q.id] = true;
    await save();
    setResult('โอเค ข้ามไปก่อนก็ได้ ไม่ว่ากัน 💙', 'ok');
    updateButtons();
  }

  // การ์ดสั่นเบาๆ ตอนไม่ผ่าน
  function shakeCard() {
    const card = $('screen-quest').querySelector('.card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  // ประกายคริสตัลเล็กๆ ตอนผ่านเควส
  function sparkle() {
    const card = $('screen-quest').querySelector('.card');
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = i % 3 ? '✦' : '❄';
      s.style.left = 10 + Math.random() * 80 + '%';
      s.style.top = 20 + Math.random() * 50 + '%';
      s.style.animationDelay = Math.random() * 0.3 + 's';
      card.appendChild(s);
      setTimeout(() => s.remove(), 1400);
    }
  }

  // ---------- ปุ่ม ----------
  $('quest-shoot').addEventListener('click', shoot);
  $('quest-skip').addEventListener('click', skip);
  $('quest-back').addEventListener('click', showList);
  $('quest-next').addEventListener('click', () => {
    const n = nextQuest();
    if (n) openQuest(n); else showList();
  });
  // จากหน้าอัลบั้ม → ดูเควสทั้งหมด (กดถ่ายใหม่ได้ แล้วอัลบั้มจะวาดใหม่)
  $('album-back').addEventListener('click', async () => {
    await renderList();
    showScreen('game');
  });
  $('to-album').addEventListener('click', () => Album.show());
  $('album-next').addEventListener('click', () => Ending.show());

  // ---------- เริ่มเกม: โหลดความคืบหน้าเดิม ----------
  async function start() {
    try {
      const saved = await DB.get('progress');
      if (saved) progress = { done: {}, skipped: {}, fails: {}, ...saved };
    } catch (e) {
      // อ่าน DB ไม่ได้ (เช่น โหมดส่วนตัว) → เริ่มใหม่ แต่ยังเล่นได้
    }
    // ครั้งแรกที่เข้าเกม → หน้าต้อนรับวันเกิดก่อน
    let welcomed = false;
    try { welcomed = !!(await DB.get('welcomed')); } catch (e) {}
    if (!welcomed && doneCount() === 0) {
      showScreen('welcome');
      return;
    }
    await showList();
  }

  $('welcome-start').addEventListener('click', async () => {
    Sound.play('magic');
    try { await DB.set('welcomed', true); } catch (e) {}
    await showList();
  });

  return { start };
})();
