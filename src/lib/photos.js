import { supabase, isSupabaseConfigured } from './supabase';

const DB_NAME = 'easter_hunt_photos';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function savePhoto(teamId, stopNumber, blob) {
  const key = `${teamId}_stop_${stopNumber}`;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ key, teamId, stopNumber, blob, uploaded: false, savedAt: Date.now() });
    tx.oncomplete = () => {
      resolve(key);
      // Try uploading immediately
      uploadPhoto(key).catch(() => {});
    };
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPhoto(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function getPhotoUrl(key) {
  const photo = await getPhoto(key);
  if (!photo) return null;
  return URL.createObjectURL(photo.blob);
}

async function uploadPhoto(key) {
  if (!navigator.onLine || !isSupabaseConfigured()) return;

  const photo = await getPhoto(key);
  if (!photo || photo.uploaded) return;

  try {
    const ext = photo.blob.type === 'image/png' ? 'png' : 'jpg';
    const path = `${photo.teamId}/stop_${photo.stopNumber}.${ext}`;

    const { error } = await supabase.storage
      .from('photos')
      .upload(path, photo.blob, { upsert: true });

    if (!error) {
      // Mark as uploaded
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ ...photo, uploaded: true });
    }
  } catch {
    // Will retry later
  }
}

export async function uploadPendingPhotos() {
  if (!navigator.onLine || !isSupabaseConfigured()) return;

  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const photos = request.result || [];
      for (const photo of photos) {
        if (!photo.uploaded) {
          uploadPhoto(photo.key).catch(() => {});
        }
      }
    };
  } catch {
    // Silent fallback
  }
}

// Upload pending photos when coming back online
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    uploadPendingPhotos();
  });
}
