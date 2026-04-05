import { supabase, isSupabaseConfigured } from './supabase';

const QUEUE_KEY = 'easter_hunt_sync_queue';

function getQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveQueue(queue) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function queueProgressUpdate(data) {
  const queue = getQueue();
  // Replace existing entry for same team to avoid duplicates
  const filtered = queue.filter((item) => item.team_id !== data.team_id);
  filtered.push({ ...data, queued_at: Date.now() });
  saveQueue(filtered);
  // Try to flush immediately
  flushQueue();
}

export async function flushQueue() {
  if (!navigator.onLine || !isSupabaseConfigured()) return;

  const queue = getQueue();
  if (queue.length === 0) return;

  const remaining = [];

  for (const item of queue) {
    try {
      const { queued_at, ...data } = item;
      const { error } = await supabase
        .from('team_progress')
        .upsert(data, { onConflict: 'team_id' });

      if (error) {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  saveQueue(remaining);
}

export async function syncProgress(teamId, teamName, currentStop, stopsCompleted, startedAt, completedAt) {
  const totalTimeSeconds = completedAt && startedAt
    ? Math.floor((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000)
    : null;

  const data = {
    team_id: teamId,
    team_name: teamName,
    current_stop: currentStop,
    stops_completed: stopsCompleted,
    started_at: startedAt,
    completed_at: completedAt,
    total_time_seconds: totalTimeSeconds,
    updated_at: new Date().toISOString(),
  };

  if (navigator.onLine && isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('team_progress')
        .upsert(data, { onConflict: 'team_id' });

      if (error) {
        queueProgressUpdate(data);
      }
    } catch {
      queueProgressUpdate(data);
    }
  } else {
    queueProgressUpdate(data);
  }
}

// Listen for coming back online
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    flushQueue();
  });
}
