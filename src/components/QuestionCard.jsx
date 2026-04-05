import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { playCorrectAnswer, playWrongAnswer } from '../lib/sounds';
import confetti from 'canvas-confetti';

export default function QuestionCard({ team, stop }) {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [showForfeit, setShowForfeit] = useState(false);
  const answerQuestion = useGameStore((s) => s.answerQuestion);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = answer.trim().toLowerCase();
    const accepted = stop.acceptedAnswers.map((a) => a.toLowerCase().trim());

    if (accepted.includes(trimmed)) {
      playCorrectAnswer();
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
      answerQuestion(stop.stopNumber);
    } else {
      playWrongAnswer();
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  }

  return (
    <div className="animate-slide-up p-6 max-w-md mx-auto w-full">
      <div className="text-center mb-2">
        <div
          className="inline-block px-4 py-1 rounded-full text-white text-sm font-bold mb-3"
          style={{ backgroundColor: team.color }}
        >
          Stop {stop.stopNumber} — Question
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <p className="text-lg font-medium text-gray-800 leading-relaxed">
          {stop.question}
        </p>
      </div>

      <form onSubmit={handleSubmit} className={shaking ? 'animate-shake' : ''}>
        <input
          type="text"
          value={answer}
          onChange={(e) => { setAnswer(e.target.value); setError(false); }}
          placeholder="Your answer..."
          className="w-full px-4 py-3 text-lg text-center rounded-xl border-2
                     border-gray-300 focus:outline-none focus:border-easter-purple
                     bg-white"
        />
        <button
          type="submit"
          className="w-full mt-3 py-3 rounded-xl text-white font-bold text-lg
                     active:scale-95 transition-transform cursor-pointer"
          style={{ backgroundColor: team.color }}
        >
          Submit Answer
        </button>
      </form>

      {error && (
        <p className="text-red-500 text-center mt-3 font-medium animate-slide-up">
          Not quite! Try again.
        </p>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={() => setShowForfeit(!showForfeit)}
          className="text-gray-400 underline text-sm cursor-pointer"
        >
          We have no fucking idea! 😩
        </button>

        {showForfeit && (
          <div className="mt-4 p-4 bg-amber-50 border-2 border-amber-200 rounded-xl animate-slide-up">
            <p className="text-amber-800 font-medium text-sm leading-relaxed">
              {stop.whatsappPrompt}
            </p>
            <p className="text-amber-600 text-xs mt-2">
              Once Rowley has been sufficiently entertained, he'll send you a clue, or the answer if your performance is top notch.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
