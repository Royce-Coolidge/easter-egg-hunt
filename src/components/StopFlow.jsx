import { useGameStore, huntData } from '../store/gameStore';
import PasswordCard from './PasswordCard';
import QuestionCard from './QuestionCard';
import RiddleCard from './RiddleCard';
import CompletionScreen from './CompletionScreen';

export default function StopFlow() {
  const { selectedTeam, currentStop, completedAt } = useGameStore();
  const getStopState = useGameStore((s) => s.getStopState);

  const team = huntData.teams.find((t) => t.id === selectedTeam);
  if (!team) return null;

  // Hunt complete
  if (completedAt) {
    return <CompletionScreen team={team} />;
  }

  const stop = team.stops.find((s) => s.stopNumber === currentStop);
  if (!stop) return null;

  const stopState = getStopState(currentStop);

  // Determine which card to show
  if (!stopState.passwordUnlocked) {
    return <PasswordCard team={team} stop={stop} />;
  }

  if (!stopState.questionAnswered) {
    return <QuestionCard team={team} stop={stop} />;
  }

  return <RiddleCard team={team} stop={stop} />;
}
