import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Calendar } from 'lucide-react';
import { formatTimestamp } from '../utils/time';
import type { QuizResult } from '../backend';

interface QuizHistoryListProps {
  quizzes: Array<[bigint, QuizResult]>;
}

export default function QuizHistoryList({ quizzes }: QuizHistoryListProps) {
  // Sort by most recent first
  const sortedQuizzes = [...quizzes].sort((a, b) => {
    return Number(b[1].createdAt - a[1].createdAt);
  });

  if (sortedQuizzes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No quiz history yet. Take your first quiz to see results here!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedQuizzes.map(([id, quiz]) => {
        const percentage = Math.round((Number(quiz.correctAnswers) / Number(quiz.totalQuestions)) * 100);
        const isGood = percentage >= 70;
        
        return (
          <Card key={Number(id)}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isGood ? 'bg-green-100 dark:bg-green-900/20' : 'bg-orange-100 dark:bg-orange-900/20'}`}>
                    <Trophy className={`h-5 w-5 ${isGood ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-lg">{percentage}%</span>
                      <Badge variant={isGood ? 'default' : 'secondary'}>
                        {Number(quiz.correctAnswers)}/{Number(quiz.totalQuestions)} correct
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Calendar className="h-3 w-3" />
                      {formatTimestamp(quiz.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">{Number(quiz.score)}</div>
                  <div className="text-xs text-muted-foreground">points</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
