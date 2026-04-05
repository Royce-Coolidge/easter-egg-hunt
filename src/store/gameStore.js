import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncProgress } from '../lib/sync';
import huntData from '../data/hunt.json';

function getTeamData(teamId) {
  return huntData.teams.find((t) => t.id === teamId) || null;
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      // State
      selectedTeam: null,
      currentStop: 1,
      stopStates: {},
      startedAt: null,
      completedAt: null,

      // Actions
      selectTeam: (teamId) => {
        const state = get();
        // If resuming the same team, don't reset
        if (state.selectedTeam === teamId) return;

        set({
          selectedTeam: teamId,
          currentStop: 1,
          stopStates: {},
          startedAt: new Date().toISOString(),
          completedAt: null,
        });

        const team = getTeamData(teamId);
        if (team) {
          syncProgress(teamId, team.name, 1, 0, new Date().toISOString(), null);
        }
      },

      getStopState: (stopNumber) => {
        const state = get();
        return state.stopStates[stopNumber] || {
          passwordUnlocked: false,
          questionAnswered: false,
          riddleRevealedAt: null,
          hintUsed: false,
          completed: false,
          photoStorageKey: null,
        };
      },

      unlockPassword: (stopNumber) => {
        set((state) => ({
          stopStates: {
            ...state.stopStates,
            [stopNumber]: {
              ...state.stopStates[stopNumber],
              passwordUnlocked: true,
              questionAnswered: false,
              riddleRevealedAt: null,
              hintUsed: state.stopStates[stopNumber]?.hintUsed || false,
              completed: false,
              photoStorageKey: state.stopStates[stopNumber]?.photoStorageKey || null,
            },
          },
        }));
      },

      answerQuestion: (stopNumber) => {
        set((state) => ({
          stopStates: {
            ...state.stopStates,
            [stopNumber]: {
              ...state.stopStates[stopNumber],
              passwordUnlocked: true,
              questionAnswered: true,
              riddleRevealedAt: state.stopStates[stopNumber]?.riddleRevealedAt || new Date().toISOString(),
              hintUsed: state.stopStates[stopNumber]?.hintUsed || false,
              completed: false,
              photoStorageKey: state.stopStates[stopNumber]?.photoStorageKey || null,
            },
          },
        }));
      },

      useHint: (stopNumber) => {
        set((state) => ({
          stopStates: {
            ...state.stopStates,
            [stopNumber]: {
              ...state.stopStates[stopNumber],
              hintUsed: true,
            },
          },
        }));
      },

      setPhotoKey: (stopNumber, key) => {
        set((state) => ({
          stopStates: {
            ...state.stopStates,
            [stopNumber]: {
              ...state.stopStates[stopNumber],
              photoStorageKey: key,
            },
          },
        }));
      },

      completeStop: (stopNumber) => {
        const state = get();
        const team = getTeamData(state.selectedTeam);
        const totalStops = team ? team.stops.length : 12;
        const isLastStop = stopNumber >= totalStops;
        const nextStop = isLastStop ? stopNumber : stopNumber + 1;
        const completedAt = isLastStop ? new Date().toISOString() : null;
        const stopsCompleted = stopNumber;

        set((s) => ({
          stopStates: {
            ...s.stopStates,
            [stopNumber]: {
              ...s.stopStates[stopNumber],
              completed: true,
            },
          },
          currentStop: nextStop,
          completedAt,
        }));

        if (team) {
          syncProgress(
            state.selectedTeam,
            team.name,
            nextStop,
            stopsCompleted,
            state.startedAt,
            completedAt
          );
        }
      },

      isHuntComplete: () => {
        const state = get();
        return state.completedAt !== null;
      },

      getElapsedSeconds: () => {
        const state = get();
        if (!state.startedAt) return 0;
        const end = state.completedAt ? new Date(state.completedAt) : new Date();
        return Math.floor((end.getTime() - new Date(state.startedAt).getTime()) / 1000);
      },

      resetTeam: () => {
        set({
          selectedTeam: null,
          currentStop: 1,
          stopStates: {},
          startedAt: null,
          completedAt: null,
        });
      },

      // For admin reset with a specific team
      resetSpecificTeam: (teamId) => {
        const state = get();
        if (state.selectedTeam === teamId) {
          get().resetTeam();
        }
      },
    }),
    {
      name: 'easter-hunt-game',
    }
  )
);

export { huntData };
