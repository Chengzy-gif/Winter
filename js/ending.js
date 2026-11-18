/* =========================================================
   ending.js — หน้าตอนจบ: ชนะเกม → แตะซอง → บอกให้แกะซองจริงในกล่อง
   ========================================================= */

const Ending = (() => {
  const $ = (id) => document.getElementById(id);

  // ฝนเกล็ดหิมะ/ประกายฉลองชัยชนะ
  function burst(count) {
    const layer = document.createElement('div');
    layer.className = 'confetti';
    const shapes = ['❄', '✦', '❅', '✧', '💙'];
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.textContent = shapes[i % shapes.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = 14 + Math.random() * 18 + 'px';
      s.style.animationDuration = 2.2 + Math.random() * 1.8 + 's';
      s.style.animationDelay = Math.random() * 0.8 + 's';
      s.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 5000);
  }

  // เปิดหน้าตอนจบ (เริ่มใหม่ทุกครั้ง: ซองปิด ข้อความซ่อน)
  function show() {
    $('envelope').classList.remove('open');
    $('end-message').hidden = true;
    $('env-tap').hidden = false;
    showScreen('end');
    burst(40);
    Sound.play('fanfare');
  }

  // แตะซอง → ฝาเปิด จดหมายเลื่อนขึ้น แล้วโชว์ข้อความ
  $('envelope').addEventListener('click', () => {
    const env = $('envelope');
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    $('env-tap').hidden = true;
    Sound.play('magic');
    if (navigator.vibrate) navigator.vibrate(30); // (iPhone ไม่สั่น แต่ Android สั่น)
    setTimeout(() => {
      $('end-message').hidden = false;
      burst(30);
      // เลื่อนให้เห็นข้อความ (จอเล็กๆ)
      $('end-message').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 900);
  });

  $('end-back').addEventListener('click', () => Album.show());

  return { show };
})();
