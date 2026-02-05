import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, TrendingUp, Target, Flame } from 'lucide-react';

interface ProgressSummaryProps {
  totalPoints: number;
  last30DaysPoints: number;
  recentScores: number[];
  consistencyStreak: number;
}

export default function ProgressSummary({
  totalPoints,
  last30DaysPoints,
  recentScores,
  consistencyStreak,
}: ProgressSummaryProps) {
  const averageScore = recentScores.length > 0
    ? Math.round(recentScores.reduce((a, b) => a + b, 0) / recentScores.length)
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Total Points
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary">{totalPoints}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Last 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-chart-2">{last30DaysPoints}</div>
          <p className="text-xs text-muted-foreground mt-1">points earned</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Target className="h-4 w-4" />
            Average Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-chart-4">{averageScore}%</div>
          <p className="text-xs text-muted-foreground mt-1">recent quizzes</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Flame className="h-4 w-4" />
            Consistency
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-chart-1">{consistencyStreak}</div>
          <p className="text-xs text-muted-foreground mt-1">quiz streak</p>
        </CardContent>
      </Card>
    </div>
  );
}
