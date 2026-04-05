import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { playHuntCompleted } from '../lib/sounds';
import confetti from 'canvas-confetti';

export default function CompletionScreen({ team }) {
  const getElapsedSeconds = useGameStore((s) => s.getElapsedSeconds);
  const totalSeconds = getElapsedSeconds();

  useEffect(() => {
    playHuntCompleted();

    // Big confetti burst
    const duration = 3000;
    const end = Date.now() + duration;

    function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: [team.color, '#7c3aed', '#ec4899'],
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: [team.color, '#eab308', '#10b981'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }
    frame();
  }, [team.color]);

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h}h ${m}m ${s}s`;
    }
    return `${m}m ${s}s`;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="animate-slide-up">
        <div className="text-8xl mb-6">🎉</div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: team.color }}>
          You finished!
        </h1>
        <div className="text-6xl my-4">{team.emoji}</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{team.name}</h2>

        <div className="bg-white rounded-2xl shadow-lg p-6 inline-block">
          <p className="text-gray-500 text-sm mb-1">Total Time</p>
          <p className="text-3xl font-bold font-mono" style={{ color: team.color }}>
            {formatTime(totalSeconds)}
          </p>
        </div>

        <p className="text-gray-400 mt-8 text-sm">
          Amazing work! Now go find some chocolate 🍫
        </p>
      </div>
    </div>
  );
}
