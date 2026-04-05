import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { huntData } from '../store/gameStore';

export default function AdminPanel() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [teams, setTeams] = useState([]);
  const [photos, setPhotos] = useState({});
  const [loading, setLoading] = useState(false);

  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin';

  function handleLogin(e) {
    e.preventDefault();
    if (password === adminPassword) {
      setAuthed(true);
      fetchData();
    }
  }

  useEffect(() => {
    if (authed) {
      const interval = setInterval(fetchData, 15000);
      return () => clearInterval(interval);
    }
  }, [authed]);

  async function fetchData() {
    if (!isSupabaseConfigured()) return;
    setLoading(true);

    try {
      const { data } = await supabase
        .from('team_progress')
        .select('*')
        .order('stops_completed', { ascending: false });

      if (data) {
        const merged = huntData.teams.map((t) => {
          const row = data.find((d) => d.team_id === t.id);
          return {
            ...t,
            progress: row || { current_stop: 0, stops_completed: 0, started_at: null, completed_at: null },
          };
        });
        setTeams(merged);
      }

      // Fetch photos
      const { data: photoFiles } = await supabase.storage.from('photos').list('', {
        limit: 100,
        sortBy: { column: 'created_at', order: 'desc' },
      });

      if (photoFiles) {
        const photoMap = {};
        for (const team of huntData.teams) {
          const { data: teamPhotos } = await supabase.storage
            .from('photos')
            .list(team.id, { limit: 50 });

          if (teamPhotos && teamPhotos.length > 0) {
            photoMap[team.id] = teamPhotos.map((f) => {
              const { data: urlData } = supabase.storage
                .from('photos')
                .getPublicUrl(`${team.id}/${f.name}`);
              return { name: f.name, url: urlData.publicUrl };
            });
          }
        }
        setPhotos(photoMap);
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
    }
    setLoading(false);
  }

  async function resetTeam(teamId, teamName) {
    if (!confirm(`Reset ${teamName}? This cannot be undone.`)) return;

    if (isSupabaseConfigured()) {
      await supabase
        .from('team_progress')
        .delete()
        .eq('team_id', teamId);
    }

    fetchData();
  }

  function formatElapsed(progress) {
    if (!progress.started_at) return '—';
    if (progress.total_time_seconds) {
      return formatSeconds(progress.total_time_seconds);
    }
    if (progress.completed_at) {
      const diff = Math.floor(
        (new Date(progress.completed_at).getTime() - new Date(progress.started_at).getTime()) / 1000
      );
      return formatSeconds(diff);
    }
    const diff = Math.floor((Date.now() - new Date(progress.started_at).getTime()) / 1000);
    return formatSeconds(diff) + ' (active)';
  }

  function formatSeconds(s) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${m}m ${sec}s`;
    return `${m}m ${sec}s`;
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <h2 className="text-2xl font-bold mb-6">🔒 Admin Panel</h2>
        <form onSubmit={handleLogin} className="w-full max-w-xs">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full px-4 py-3 text-center rounded-xl border-2 border-gray-300
                       focus:outline-none focus:border-easter-purple bg-white mb-3"
          />
          <button
            type="submit"
            className="w-full py-3 bg-easter-purple text-white font-bold rounded-xl
                       cursor-pointer active:scale-95 transition-transform"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">🔧 Admin Panel</h2>

      {loading && (
        <div className="text-center text-gray-400 mb-4">Refreshing...</div>
      )}

      {!isSupabaseConfigured() && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-amber-700 text-sm text-center">
          Supabase not configured — admin features limited
        </div>
      )}

      <div className="space-y-4">
        {teams.map((team) => (
          <div key={team.id} className="bg-white rounded-2xl shadow-md p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{team.emoji}</span>
                <span className="font-bold">{team.name}</span>
              </div>
              <button
                onClick={() => resetTeam(team.id, team.name)}
                className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm font-medium
                           cursor-pointer active:scale-95 transition-transform"
              >
                Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="bg-gray-50 rounded-lg p-2">
                <span className="text-gray-500">Current Stop:</span>{' '}
                <span className="font-bold">{team.progress.current_stop || 0}</span>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <span className="text-gray-500">Completed:</span>{' '}
                <span className="font-bold">{team.progress.stops_completed || 0}/{team.stops.length}</span>
              </div>
              <div className="bg-gray-50 rounded-lg p-2 col-span-2">
                <span className="text-gray-500">Time:</span>{' '}
                <span className="font-bold">{formatElapsed(team.progress)}</span>
              </div>
            </div>

            {photos[team.id] && photos[team.id].length > 0 && (
              <div className="mt-3">
                <p className="text-sm text-gray-500 mb-2">Photos:</p>
                <div className="flex gap-2 overflow-x-auto">
                  {photos[team.id].map((photo) => (
                    <img
                      key={photo.name}
                      src={photo.url}
                      alt={photo.name}
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
