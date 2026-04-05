import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useGameStore, huntData } from '../store/gameStore';

function emptyRow(team) {
  return {
    team_id: team.id,
    team_name: team.name,
    current_stop: 0,
    stops_completed: 0,
    started_at: null,
    completed_at: null,
    total_time_seconds: null,
  };
}

export default function Leaderboard() {
  const [remoteTeams, setRemoteTeams] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(!navigator.onLine);

  // Read local state directly from Zustand so the board re-renders on progress
  const selectedTeam = useGameStore((s) => s.selectedTeam);
  const currentStop = useGameStore((s) => s.currentStop);
  const stopStates = useGameStore((s) => s.stopStates);
  const startedAt = useGameStore((s) => s.startedAt);
  const completedAt = useGameStore((s) => s.completedAt);

  useEffect(() => {
    fetchProgress();

    let channel;
    if (isSupabaseConfigured()) {
      channel = supabase
        .channel('team_progress_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'team_progress' },
          () => fetchProgress()
        )
        .subscribe();
    }

    const interval = setInterval(fetchProgress, 30000);

    function handleOnline() { setOffline(false); fetchProgress(); }
    function handleOffline() { setOffline(true); }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      channel?.unsubscribe();
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function fetchProgress() {
    if (!isSupabaseConfigured() || !navigator.onLine) {
      setRemoteTeams(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('team_progress')
        .select('*')
        .order('stops_completed', { ascending: false });

      if (!error && data) {
        setRemoteTeams(data);
      }
    } catch {
      // Keep existing remote data
    }
    setLoading(false);
  }

  // Build the local progress row for the current team
  function getLocalRow() {
    if (!selectedTeam) return null;
    const team = huntData.teams.find((t) => t.id === selectedTeam);
    if (!team) return null;

    const stopsCompleted = Object.values(stopStates).filter((s) => s.completed).length;
    const totalTimeSeconds = completedAt && startedAt
      ? Math.floor((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000)
      : null;

    return {
      team_id: selectedTeam,
      team_name: team.name,
      current_stop: currentStop,
      stops_completed: stopsCompleted,
      started_at: startedAt,
      completed_at: completedAt,
      total_time_seconds: totalTimeSeconds,
    };
  }

  // Merge remote data with local state — local wins for the current team
  function getMergedTeams() {
    const localRow = getLocalRow();

    return huntData.teams.map((t) => {
      // Local team — always use local state (most up to date)
      if (localRow && t.id === localRow.team_id) {
        return localRow;
      }
      // Other teams — use remote if available
      const remoteRow = remoteTeams?.find((r) => r.team_id === t.id);
      return remoteRow || emptyRow(t);
    });
  }

  function getTeamMeta(teamId) {
    return huntData.teams.find((t) => t.id === teamId) || {};
  }

  function formatElapsed(row) {
    if (row.total_time_seconds) {
      return formatSeconds(row.total_time_seconds);
    }
    if (row.started_at && !row.completed_at) {
      const elapsed = Math.floor((Date.now() - new Date(row.started_at).getTime()) / 1000);
      return formatSeconds(elapsed);
    }
    return '—';
  }

  function formatSeconds(s) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${m}m ${sec}s`;
    return `${m}m ${sec}s`;
  }

  // Tick the elapsed time every second for active teams
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-easter-purple" />
      </div>
    );
  }

  const teams = getMergedTeams();

  return (
    <div className="p-6 max-w-md mx-auto w-full">
      <h2 className="text-2xl font-bold text-center mb-6">🏆 Leaderboard</h2>

      {offline && (
        <p className="text-center text-amber-600 text-sm mb-4 bg-amber-50 rounded-lg p-2">
          Offline — showing local progress
        </p>
      )}

      <div className="space-y-4">
        {teams.map((row) => {
          const meta = getTeamMeta(row.team_id);
          const totalStops = meta.stops?.length || 12;
          const progress = Math.round((row.stops_completed / totalStops) * 100);
          const isComplete = !!row.completed_at;

          return (
            <div
              key={row.team_id}
              className="bg-white rounded-2xl shadow-md p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{meta.emoji}</span>
                  <span className="font-bold text-gray-800">
                    {row.team_name}
                  </span>
                </div>
                {isComplete && (
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">
                    Finished!
                  </span>
                )}
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                <div
                  className="h-3 rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: meta.color || '#7c3aed',
                  }}
                />
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Stop {row.stops_completed} of {totalStops}</span>
                <span>{formatElapsed(row)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
