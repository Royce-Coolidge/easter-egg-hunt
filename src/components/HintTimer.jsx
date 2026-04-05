import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { playHintUnlocked } from '../lib/sounds';

const HINT_DELAY_MS = 10 * 60 * 1000; // 10 minutes

export default function HintTimer({ stopNumber, hint }) {
  const getStopState = useGameStore((s) => s.getStopState);
  const useHint = useGameStore((s) => s.useHint);
  const stopState = getStopState(stopNumber);

  const [remaining, setRemaining] = useState(null);
  const [unlocked, setUnlocked] = useState(stopState.hintUsed);
  const [showHint, setShowHint] = useState(stopState.hintUsed);

  useEffect(() => {
    if (unlocked) return;

    const revealedAt = stopState.riddleRevealedAt;
    if (!revealedAt) return;

    function tick() {
      const elapsed = Date.now() - new Date(revealedAt).getTime();
      const left = Math.max(0, HINT_DELAY_MS - elapsed);
      setRemaining(left);

      if (left <= 0) {
        setUnlocked(true);
        playHintUnlocked();
      }
    }

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [stopState.riddleRevealedAt, unlocked]);

  function handleShowHint() {
    setShowHint(true);
    useHint(stopNumber);
  }

  function formatTime(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }

  if (showHint) {
    return (
      <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 animate-slide-up">
        <p className="text-sm font-bold text-yellow-700 mb-1">💡 Hint</p>
        <p className="text-yellow-800">{hint}</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      {unlocked ? (
        <button
          onClick={handleShowHint}
          className="px-6 py-2 bg-yellow-400 text-yellow-900 font-bold rounded-xl
                     active:scale-95 transition-transform cursor-pointer animate-pulse-glow"
        >
          💡 Show Hint
        </button>
      ) : (
        <div className="text-gray-400 text-sm">
          <span>Hint unlocks in </span>
          <span className="font-mono font-bold text-gray-600">
            {remaining !== null ? formatTime(remaining) : '10:00'}
          </span>
        </div>
      )}
    </div>
  );
}
