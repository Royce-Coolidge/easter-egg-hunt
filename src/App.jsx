import { useState } from 'react';
import { useGameStore } from './store/gameStore';
import HomeScreen from './components/HomeScreen';
import StopFlow from './components/StopFlow';
import Leaderboard from './components/Leaderboard';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const selectedTeam = useGameStore((s) => s.selectedTeam);
  const selectTeam = useGameStore((s) => s.selectTeam);
  const resetTeam = useGameStore((s) => s.resetTeam);
  const [view, setView] = useState('game'); // 'game' | 'leaderboard'

  // Admin route
  if (window.location.pathname === '/admin') {
    return <AdminPanel />;
  }

  // No team selected — show home
  if (!selectedTeam) {
    return (
      <div className="min-h-screen">
        <HomeScreen onTeamSelect={(teamId) => selectTeam(teamId)} />
      </div>
    );
  }

  // Team selected — show game + bottom nav
  return (
    <div className="min-h-screen pb-20">
      {/* Main content */}
      <div className="pt-2">
        {view === 'game' ? <StopFlow /> : <Leaderboard />}
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="max-w-md mx-auto flex">
          <button
            onClick={() => setView('game')}
            className={`flex-1 py-3 text-center cursor-pointer transition-colors ${
              view === 'game'
                ? 'text-easter-purple font-bold'
                : 'text-gray-400'
            }`}
          >
            <span className="text-xl block">🥚</span>
            <span className="text-xs">Hunt</span>
          </button>
          <button
            onClick={() => setView('leaderboard')}
            className={`flex-1 py-3 text-center cursor-pointer transition-colors ${
              view === 'leaderboard'
                ? 'text-easter-purple font-bold'
                : 'text-gray-400'
            }`}
          >
            <span className="text-xl block">🏆</span>
            <span className="text-xs">Leaderboard</span>
          </button>
          <button
            onClick={() => {
              if (confirm('Leave team? Your progress is saved.')) {
                resetTeam();
              }
            }}
            className="flex-1 py-3 text-center text-gray-400 cursor-pointer transition-colors"
          >
            <span className="text-xl block">🚪</span>
            <span className="text-xs">Leave</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
