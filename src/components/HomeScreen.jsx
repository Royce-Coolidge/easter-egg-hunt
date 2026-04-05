import { useState } from 'react';
import { huntData } from '../store/gameStore';
import TeamPin from './TeamPin';
import { resumeAudio } from '../lib/sounds';

export default function HomeScreen({ onTeamSelect }) {
  const [pinTeam, setPinTeam] = useState(null);

  function handleCardTap(team) {
    resumeAudio();
    setPinTeam(team);
  }

  function handlePinSuccess(teamId) {
    onTeamSelect(teamId);
  }

  if (pinTeam) {
    return (
      <TeamPin
        team={pinTeam}
        onSuccess={() => handlePinSuccess(pinTeam.id)}
        onBack={() => setPinTeam(null)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold mb-2">🥚 Easter Egg Hunt</h1>
        <p className="text-lg text-gray-500">Tap your team to begin!</p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        {huntData.teams.map((team) => (
          <button
            key={team.id}
            onClick={() => handleCardTap(team)}
            className="w-full rounded-2xl p-6 text-white font-bold text-xl
                       shadow-lg active:scale-95 transition-transform duration-150
                       flex items-center gap-4 cursor-pointer"
            style={{ backgroundColor: team.color }}
          >
            <span className="text-4xl">{team.emoji}</span>
            <span>{team.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
