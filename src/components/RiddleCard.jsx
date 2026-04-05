import { useGameStore } from '../store/gameStore';
import { playStopCompleted } from '../lib/sounds';
import HintTimer from './HintTimer';

import confetti from 'canvas-confetti';

export default function RiddleCard({ team, stop }) {
  const completeStop = useGameStore((s) => s.completeStop);

  function handleComplete() {
    playStopCompleted();
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    completeStop(stop.stopNumber);
  }

  return (
    <div className="animate-slide-up p-6 max-w-md mx-auto w-full">
      <div className="text-center mb-2">
        <div
          className="inline-block px-4 py-1 rounded-full text-white text-sm font-bold mb-3"
          style={{ backgroundColor: team.color }}
        >
          Stop {stop.stopNumber} — Riddle
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="text-4xl mb-3">🧩</div>
        <p className="text-lg font-medium text-gray-800 leading-relaxed italic">
          "{stop.riddle}"
        </p>
      </div>

      <div className="space-y-4">
        <HintTimer stopNumber={stop.stopNumber} hint={stop.hint} />

        <button
          onClick={handleComplete}
          className="w-full py-4 rounded-xl text-white font-bold text-lg
                     active:scale-95 transition-transform cursor-pointer shadow-lg"
          style={{ backgroundColor: team.color }}
        >
          We're on our way! 🏃
        </button>
      </div>
    </div>
  );
}
