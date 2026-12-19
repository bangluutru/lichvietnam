export interface StoredPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  createdAt: number;
}

const DB_NAME = "lichvietnam_photos_v1";
const DB_VERSION = 2;
const STORE_PHOTOS = "photos";
const STORE_BACKGROUNDS = "backgrounds";
const MAX_PHOTOS = 6;
const MAX_BACKGROUNDS = 6;
const MAX_FILE_BYTES = 20 * 1024 * 1024;

const memoryPhotos: StoredPhoto[] = [];
const memoryBackgrounds: StoredPhoto[] = [];

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
          db.createObjectStore(STORE_PHOTOS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_BACKGROUNDS)) {
          db.createObjectStore(STORE_BACKGROUNDS, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function listFromStore(
  storeName: string,
  fallback: StoredPhoto[],
  maxItems: number
): Promise<StoredPhoto[]> {
  const db = await openDb();
  if (!db) return [...fallback];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredPhoto[]) || [];
        resolve(items.sort((a, b) => a.createdAt - b.createdAt).slice(-maxItems));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function putInStore(
  storeName: string,
  fallback: StoredPhoto[],
  item: StoredPhoto,
  maxItems: number
): Promise<void> {
  const db = await openDb();
  if (!db) {
    const existingIdx = fallback.findIndex((p) => p.id === item.id);
    if (existingIdx >= 0) {
      fallback[existingIdx] = item;
    } else {
      while (fallback.length >= maxItems) fallback.shift();
      fallback.push(item);
    }
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
      const getAllReq = store.getAll();
      getAllReq.onsuccess = () => {
        const existing = ((getAllReq.result as StoredPhoto[]) || []).sort(
          (a, b) => a.createdAt - b.createdAt
        );
        const alreadyExists = existing.some((p) => p.id === item.id);
        if (!alreadyExists && existing.length >= maxItems) {
          const toEvict = existing.slice(0, existing.length - maxItems + 1);
          for (const old of toEvict) {
            store.delete(old.id);
          }
        }
        store.put(item);
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function deleteFromStore(
  storeName: string,
  fallback: StoredPhoto[],
  id: string
): Promise<void> {
  const db = await openDb();
  if (!db) {
    const idx = fallback.findIndex((p) => p.id === id);
    if (idx >= 0) fallback.splice(idx, 1);
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function listStoredPhotos(): Promise<StoredPhoto[]> {
  return listFromStore(STORE_PHOTOS, memoryPhotos, MAX_PHOTOS);
}

export function addStoredPhoto(photo: StoredPhoto): Promise<void> {
  return putInStore(STORE_PHOTOS, memoryPhotos, photo, MAX_PHOTOS);
}

export function deleteStoredPhoto(id: string): Promise<void> {
  return deleteFromStore(STORE_PHOTOS, memoryPhotos, id);
}

export function listCustomBackgrounds(): Promise<StoredPhoto[]> {
  return listFromStore(STORE_BACKGROUNDS, memoryBackgrounds, MAX_BACKGROUNDS);
}

export function addCustomBackground(photo: StoredPhoto): Promise<void> {
  return putInStore(STORE_BACKGROUNDS, memoryBackgrounds, photo, MAX_BACKGROUNDS);
}

export function deleteCustomBackground(id: string): Promise<void> {
  return deleteFromStore(STORE_BACKGROUNDS, memoryBackgrounds, id);
}

/**
 * Downscale uploaded photo client-side into a compact JPEG data URL.
 * Rejects non-image files and files larger than 20 MB with clear Vietnamese error messages.
 */
export function resizeImageFileToDataUrl(
  file: File,
  maxDim = 720,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Tệp đã chọn không phải là hình ảnh hợp lệ (PNG, JPG, WebP...)."));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error("Ảnh vượt quá dung lượng tối đa 20MB. Vui lòng chọn ảnh nhẹ hơn."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh trên thiết bị."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Không thể giải mã hình ảnh. Hãy thử ảnh JPG hoặc PNG khác."));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Trình duyệt không hỗ trợ xử lý ảnh (Canvas)."));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const clampedQ = Math.min(0.95, Math.max(0.5, quality));
        resolve(canvas.toDataURL("image/jpeg", clampedQ));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
