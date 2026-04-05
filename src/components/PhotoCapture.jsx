import { useState, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { savePhoto, getPhotoUrl } from '../lib/photos';

export default function PhotoCapture({ teamId, stopNumber }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();
  const setPhotoKey = useGameStore((s) => s.setPhotoKey);
  const getStopState = useGameStore((s) => s.getStopState);
  const stopState = getStopState(stopNumber);

  // Load existing photo preview on mount
  useState(() => {
    if (stopState.photoStorageKey) {
      getPhotoUrl(stopState.photoStorageKey).then((url) => {
        if (url) setPreviewUrl(url);
      });
    }
  });

  async function handleCapture(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSaving(true);
    try {
      const blob = new Blob([await file.arrayBuffer()], { type: file.type });
      const key = await savePhoto(teamId, stopNumber, blob);
      setPhotoKey(stopNumber, key);

      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      console.error('Photo save failed:', err);
    }
    setSaving(false);
  }

  return (
    <div className="text-center">
      {previewUrl ? (
        <div className="mb-2">
          <img
            src={previewUrl}
            alt="Team photo"
            className="w-full max-w-xs mx-auto rounded-xl shadow-md"
          />
          <p className="text-green-600 text-sm mt-1 font-medium">📸 Photo saved!</p>
        </div>
      ) : (
        <>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleCapture}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={saving}
            className="px-6 py-2 bg-easter-purple text-white font-bold rounded-xl
                       active:scale-95 transition-transform cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : '📸 Take Photo'}
          </button>
        </>
      )}
    </div>
  );
}
