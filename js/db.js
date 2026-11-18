/* =========================================================
   db.js — เก็บรูปและความคืบหน้าไว้ "ในเครื่อง" ด้วย IndexedDB
   - รูปไม่ถูกส่งไปไหนทั้งนั้น อยู่ในเครื่อง Winter เท่านั้น
   - ไม่ใช้ localStorage เก็บรูป เพราะพื้นที่น้อยเกิน (~5MB)
   - เก็บรูปเป็น ArrayBuffer แทน Blob เพราะ Safari รุ่นเก่ามีบั๊กเก็บ Blob
   ========================================================= */

const DB = (() => {
  const NAME = 'winter-gift';
  const VERSION = 1;
  let dbPromise = null;

  // เปิดฐานข้อมูล (สร้างตารางครั้งแรก)
  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        // photos: key = รหัสเควส (เช่น 'q1'), value = ข้อมูลรูป
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos');
        // state: key-value ทั่วไป เช่น ความคืบหน้าเกม
        if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    // ขอให้เบราว์เซอร์อย่าลบข้อมูลเราทิ้งเอง (ถ้ารองรับ)
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return dbPromise;
  }

  // ตัวช่วยรันคำสั่งใน 1 transaction แล้วรอผล
  async function run(store, mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(req ? req.result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  return {
    // บันทึกรูป: photo = { blob, width, height, front, source }
    async savePhoto(key, photo) {
      // new Response(...) ใช้ได้กับ Safari รุ่นเก่ากว่า blob.arrayBuffer()
      const buf = await new Response(photo.blob).arrayBuffer();
      const record = {
        buf,
        type: photo.blob.type || 'image/jpeg',
        width: photo.width,
        height: photo.height,
        front: !!photo.front,   // ถ่ายจากกล้องหน้าหรือเปล่า
        source: photo.source,   // 'camera' | 'file-camera' | 'library'
        at: Date.now(),
      };
      await run('photos', 'readwrite', (s) => s.put(record, key));
    },

    // อ่านรูป → { blob, url, ...ข้อมูลอื่น } หรือ null ถ้าไม่มี
    async getPhoto(key) {
      const r = await run('photos', 'readonly', (s) => s.get(key));
      if (!r) return null;
      const blob = new Blob([r.buf], { type: r.type });
      return { ...r, buf: undefined, blob, url: URL.createObjectURL(blob) };
    },

    // รายชื่อ key ของรูปทั้งหมด
    async photoKeys() {
      return (await run('photos', 'readonly', (s) => s.getAllKeys())) || [];
    },

    async deletePhoto(key) {
      await run('photos', 'readwrite', (s) => s.delete(key));
    },

    async clearPhotos() {
      await run('photos', 'readwrite', (s) => s.clear());
    },

    // ---- key-value สำหรับความคืบหน้า ----
    async get(key) {
      return run('state', 'readonly', (s) => s.get(key));
    },
    async set(key, value) {
      await run('state', 'readwrite', (s) => s.put(value, key));
    },
    async clearState() {
      await run('state', 'readwrite', (s) => s.clear());
    },
  };
})();
