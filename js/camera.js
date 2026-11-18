/* =========================================================
   camera.js — หน้ากล้องเต็มจอ + ทางสำรองเมื่อเปิดกล้องไม่ได้

   ใช้งาน:  const photo = await Camera.take({ title: '...', facing: 'user' });
   - ต้องเรียกจากการกดปุ่ม (iOS Safari บังคับ)
   - ได้ผลเป็น { blob, width, height, front, source } หรือ null ถ้ากดปิด
   - front = true เมื่อถ่ายจากกล้องหน้าแบบสดๆ (ใช้ตรวจเควสเซลฟี่)
   - source: 'camera' (กล้องสด) | 'file-camera' (กล้องของระบบ) | 'library' (อัลบั้ม)

   ลำดับทางสำรอง:
   1) กล้องสดในหน้าเว็บ (getUserMedia)
   2) ถ้าไม่ได้ (ไม่อนุญาต/ไม่มีกล้อง) → ปุ่มเปิดกล้องของระบบ <input capture>
   3) และปุ่มเลือกรูปจากอัลบั้มมีให้กดเสมอ → ไม่มีทางตัน
   ========================================================= */

const Camera = (() => {
  const MAX_SIDE = 1280;   // ย่อรูปให้ด้านยาวสุดไม่เกินนี้ (ประหยัดพื้นที่)
  const QUALITY = 0.82;    // คุณภาพ JPEG

  const $ = (id) => document.getElementById(id);
  const el = {
    root: $('camera'), video: $('cam-video'), preview: $('cam-preview'),
    title: $('cam-title'), msg: $('cam-msg'),
    shutter: $('cam-shutter'), flip: $('cam-flip'), library: $('cam-library'),
    close: $('cam-close'), bar: $('cam-bar'), confirm: $('cam-confirm'),
    retake: $('cam-retake'), ok: $('cam-ok'),
    fallback: $('cam-fallback'), sysCam: $('cam-syscam'), sysLib: $('cam-syslib'),
    fileCam: $('file-camera'), fileLib: $('file-library'),
  };

  let stream = null;
  let facing = 'environment';
  let pending = null;   // รูปที่ถ่ายแล้วรอยืนยัน
  let finish = null;    // ฟังก์ชันส่งผลกลับให้คนเรียก

  // ---------- เปิด/ปิดกล้องสด ----------
  async function startStream() {
    stopStream();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no-gum');
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false,
    });
    el.video.srcObject = stream;
    // กล้องหน้า → กลับด้านภาพให้เหมือนส่องกระจก
    el.video.classList.toggle('mirror', isFrontStream());
    await el.video.play().catch(() => {});
  }

  function stopStream() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    el.video.srcObject = null;
  }

  // เช็กว่ากล้องที่เปิดอยู่เป็นกล้องหน้าจริงไหม (ถามจากตัวกล้องเอง ถ้าบอกได้)
  function isFrontStream() {
    if (!stream) return false;
    const track = stream.getVideoTracks()[0];
    const s = track && track.getSettings ? track.getSettings() : {};
    if (s.facingMode) return s.facingMode === 'user';
    return facing === 'user';
  }

  // ---------- ย่อรูป ----------
  // วาดภาพลง canvas ขนาดใหม่ แล้วแปลงเป็น JPEG
  function downscale(source, srcW, srcH, mirror) {
    const scale = Math.min(1, MAX_SIDE / Math.max(srcW, srcH));
    const w = Math.round(srcW * scale);
    const h = Math.round(srcH * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.drawImage(source, 0, 0, w, h);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve({ blob, width: w, height: h }), 'image/jpeg', QUALITY);
    });
  }

  // แปลงไฟล์รูป (จากกล้องระบบ/อัลบั้ม) → รูปย่อ
  // ใช้ <img> เพราะ Safari จะหมุนรูปตามข้อมูล EXIF ให้อัตโนมัติ
  function fileToPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        const out = await downscale(img, img.naturalWidth, img.naturalHeight, false);
        URL.revokeObjectURL(url);
        resolve(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
      img.src = url;
    });
  }

  // ---------- สลับโหมดหน้าจอ: กำลังถ่าย / รอยืนยัน / ทางสำรอง ----------
  function setMode(mode, message) {
    el.video.hidden = mode !== 'live';
    el.bar.hidden = mode !== 'live';
    el.preview.hidden = mode !== 'confirm';
    el.confirm.hidden = mode !== 'confirm';
    el.fallback.hidden = mode !== 'fallback';
    el.msg.hidden = !message;
    el.msg.textContent = message || '';
  }

  function showConfirm(photo) {
    pending = photo;
    if (el.preview.src) URL.revokeObjectURL(el.preview.src);
    el.preview.src = URL.createObjectURL(photo.blob);
    setMode('confirm');
  }

  async function openLive() {
    try {
      await startStream();
      setMode('live');
    } catch (e) {
      // ไม่ได้รับอนุญาต / ไม่มีกล้อง / เบราว์เซอร์ไม่รองรับ → ใช้ทางสำรอง
      stopStream();
      setMode('fallback', 'เปิดกล้องในหน้านี้ไม่ได้ 🥲 ไม่เป็นไร ใช้ปุ่มข้างล่างแทนได้เลย');
    }
  }

  function done(result) {
    stopStream();
    el.root.hidden = true;
    document.body.classList.remove('cam-open');
    if (el.preview.src) { URL.revokeObjectURL(el.preview.src); el.preview.removeAttribute('src'); }
    const f = finish;
    finish = null;
    pending = null;
    if (f) f(result);
  }

  // ---------- ปุ่มต่างๆ ----------
  el.shutter.addEventListener('click', async () => {
    const v = el.video;
    if (!v.videoWidth) return; // กล้องยังไม่พร้อม
    Sound.play('shutter');
    el.root.classList.remove('flash');
    void el.root.offsetWidth;
    el.root.classList.add('flash'); // แฟลชขาววาบ
    const front = isFrontStream();
    const out = await downscale(v, v.videoWidth, v.videoHeight, front);
    stopStream(); // หยุดกล้องระหว่างรอยืนยัน (ประหยัดแบต)
    showConfirm({ ...out, front, source: 'camera' });
  });

  el.flip.addEventListener('click', async () => {
    facing = facing === 'user' ? 'environment' : 'user';
    await openLive();
  });

  el.retake.addEventListener('click', () => {
    pending = null;
    openLive();
  });

  el.ok.addEventListener('click', () => done(pending));
  el.close.addEventListener('click', () => done(null));

  // ปุ่มเปิด input ไฟล์ (ต้องกดจากนิ้วโดยตรง iOS ถึงยอม)
  el.library.addEventListener('click', () => el.fileLib.click());
  el.sysLib.addEventListener('click', () => el.fileLib.click());
  el.sysCam.addEventListener('click', () => {
    el.fileCam.setAttribute('capture', facing === 'user' ? 'user' : 'environment');
    el.fileCam.click();
  });

  // เมื่อเลือกรูป/ถ่ายรูปจากระบบเสร็จ
  function onFile(input, source) {
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.value = ''; // ล้างค่า เพื่อให้เลือกรูปเดิมซ้ำได้
      if (!file) return;
      try {
        stopStream();
        const out = await fileToPhoto(file);
        showConfirm({ ...out, front: false, source });
      } catch (e) {
        setMode('fallback', 'เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ 🙏');
      }
    });
  }
  onFile(el.fileCam, 'file-camera');
  onFile(el.fileLib, 'library');

  // ---------- ฟังก์ชันหลัก ----------
  function take({ title = '', facing: want = 'environment' } = {}) {
    if (finish) done(null); // ถ้ามีค้างอยู่ ปิดอันเก่าก่อน
    facing = want;
    el.title.textContent = title;
    el.root.hidden = false;
    document.body.classList.add('cam-open');
    setMode('live');
    // เรียก getUserMedia ทันทีในจังหวะกดปุ่ม (ห้ามมี await คั่นก่อนหน้า)
    openLive();
    return new Promise((resolve) => { finish = resolve; });
  }

  // ถ้าสลับแอป/ล็อกจอ ให้ปิดกล้อง แล้วเปิดใหม่ตอนกลับมา
  document.addEventListener('visibilitychange', () => {
    if (el.root.hidden || !el.confirm.hidden || !el.fallback.hidden) return;
    if (document.visibilityState === 'hidden') stopStream();
    else openLive();
  });

  return { take, downscale };
})();
