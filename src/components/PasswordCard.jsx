import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { playCorrectPassword, playWrongPassword } from '../lib/sounds';
import confetti from 'canvas-confetti';

export default function PasswordCard({ team, stop }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const unlockPassword = useGameStore((s) => s.unlockPassword);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = password.trim().toUpperCase();

    if (trimmed === stop.password.toUpperCase()) {
      playCorrectPassword();
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
      unlockPassword(stop.stopNumber);
    } else {
      playWrongPassword();
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  }

  return (
    <div className="animate-slide-up p-6 max-w-md mx-auto w-full">
      <div className="text-center mb-6">
        <div
          className="inline-block px-4 py-1 rounded-full text-white text-sm font-bold mb-3"
          style={{ backgroundColor: team.color }}
        >
          Stop {stop.stopNumber} of {team.stops.length}
        </div>
        <h2 className="text-2xl font-bold text-gray-800">
          {stop.stopNumber === 1 ? stop.locationName : '?'}
        </h2>
        <p className="text-gray-500 mt-1">Enter the password hidden at this location</p>
      </div>

      <form onSubmit={handleSubmit} className={shaking ? 'animate-shake' : ''}>
        <input
          type="text"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(false); }}
          placeholder="Enter password..."
          autoCapitalize="characters"
          className="w-full px-4 py-3 text-lg text-center font-bold rounded-xl border-2
                     border-gray-300 focus:outline-none focus:border-easter-purple
                     bg-white"
        />
        <button
          type="submit"
          className="w-full mt-3 py-3 rounded-xl text-white font-bold text-lg
                     active:scale-95 transition-transform cursor-pointer"
          style={{ backgroundColor: team.color }}
        >
          Submit Password
        </button>
      </form>

      {error && (
        <p className="text-red-500 text-center mt-3 font-medium animate-slide-up">
          Wrong password — try again!
        </p>
      )}

    </div>
  );
}
