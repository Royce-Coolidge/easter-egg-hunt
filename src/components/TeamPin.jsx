import { useState, useRef } from 'react';

export default function TeamPin({ team, onSuccess, onBack }) {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];

  function handleChange(index, value) {
    if (!/^\d?$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError(false);

    if (value && index < 3) {
      inputRefs[index + 1].current.focus();
    }

    // Auto-submit when all 4 digits entered
    if (value && index === 3) {
      const entered = newPin.join('');
      if (entered === team.pin) {
        onSuccess();
      } else {
        setError(true);
        setShaking(true);
        setTimeout(() => {
          setShaking(false);
          setPin(['', '', '', '']);
          inputRefs[0].current.focus();
        }, 600);
      }
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 text-gray-400 text-lg cursor-pointer"
      >
        ← Back
      </button>

      <div className="text-center mb-8">
        <span className="text-6xl mb-4 block">{team.emoji}</span>
        <h2 className="text-2xl font-bold" style={{ color: team.color }}>
          {team.name}
        </h2>
        <p className="text-gray-500 mt-2">Enter your 4-digit PIN</p>
      </div>

      <div className={`flex gap-3 mb-6 ${shaking ? 'animate-shake' : ''}`}>
        {pin.map((digit, i) => (
          <input
            key={i}
            ref={inputRefs[i]}
            type="tel"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className="w-14 h-16 text-center text-2xl font-bold rounded-xl border-2
                       focus:outline-none focus:ring-2 transition-colors"
            style={{
              borderColor: error ? '#ef4444' : '#d1d5db',
              focusRingColor: team.color,
            }}
            autoFocus={i === 0}
          />
        ))}
      </div>

      {error && (
        <p className="text-red-500 font-medium animate-slide-up">
          Wrong PIN — try again!
        </p>
      )}
    </div>
  );
}
