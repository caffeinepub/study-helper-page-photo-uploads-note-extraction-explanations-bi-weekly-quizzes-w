import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserPoints, useGetUserQuizzes } from '../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import ProgressSummary from '../components/ProgressSummary';
import QuizHistoryList from '../components/QuizHistoryList';

export default function ProgressPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  
  const { data: totalPoints, isLoading: pointsLoading } = useGetUserPoints(principal);
  const { data: quizzes, isLoading: quizzesLoading } = useGetUserQuizzes(principal);

  if (pointsLoading || quizzesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate last 30 days points
  const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  const recentQuizzes = quizzes?.filter(([_, quiz]) => {
    const quizTime = Number(quiz.createdAt) / 1000000;
    return quizTime > thirtyDaysAgo;
  }) || [];
  
  const last30DaysPoints = recentQuizzes.reduce((sum, [_, quiz]) => sum + Number(quiz.score), 0);

  // Calculate recent scores (last 5 quizzes)
  const sortedQuizzes = [...(quizzes || [])].sort((a, b) => 
    Number(b[1].createdAt - a[1].createdAt)
  );
  const recentScores = sortedQuizzes.slice(0, 5).map(([_, quiz]) => 
    Math.round((Number(quiz.correctAnswers) / Number(quiz.totalQuestions)) * 100)
  );

  // Calculate consistency streak (consecutive quizzes within 16 days of each other)
  let consistencyStreak = 0;
  for (let i = 0; i < sortedQuizzes.length - 1; i++) {
    const current = Number(sortedQuizzes[i][1].createdAt) / 1000000;
    const next = Number(sortedQuizzes[i + 1][1].createdAt) / 1000000;
    const daysBetween = (current - next) / (24 * 60 * 60 * 1000);
    
    if (daysBetween <= 16) { // Allow 2 days grace period
      consistencyStreak++;
    } else {
      break;
    }
  }
  if (sortedQuizzes.length > 0) consistencyStreak++; // Count the most recent quiz

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Progress</h1>
        <p className="text-muted-foreground">
          Track your learning journey and celebrate your achievements
        </p>
      </div>

      <ProgressSummary
        totalPoints={Number(totalPoints || 0)}
        last30DaysPoints={last30DaysPoints}
        recentScores={recentScores}
        consistencyStreak={consistencyStreak}
      />

      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Quiz Results</h2>
        <QuizHistoryList quizzes={sortedQuizzes.slice(0, 10)} />
      </div>
    </div>
  );
}
