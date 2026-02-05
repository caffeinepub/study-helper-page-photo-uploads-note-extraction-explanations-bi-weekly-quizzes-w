import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserQuizzes, useGetUserKeyPoints, useSaveQuizResult } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Loader2, BookOpen } from 'lucide-react';
import QuizRunner, { type QuizQuestion } from '../components/QuizRunner';
import QuizHistoryList from '../components/QuizHistoryList';
import { generateQuizFromKeyPoints } from '../utils/quizGeneration';
import { formatTimestamp, getTimeUntilNext } from '../utils/time';

export default function QuizzesPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  
  const { data: quizzes, isLoading: quizzesLoading } = useGetUserQuizzes(principal);
  const { data: keyPoints, isLoading: keyPointsLoading } = useGetUserKeyPoints(principal);
  const saveQuizResult = useSaveQuizResult();

  const [isQuizActive, setIsQuizActive] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  // Calculate quiz availability (14 days from last quiz)
  const lastQuizTime = quizzes && quizzes.length > 0
    ? quizzes.sort((a, b) => Number(b[1].createdAt - a[1].createdAt))[0][1].createdAt
    : null;

  const QUIZ_INTERVAL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
  const now = Date.now();
  const lastQuizMs = lastQuizTime ? Number(lastQuizTime) / 1000000 : 0;
  const isQuizDue = !lastQuizTime || (now - lastQuizMs) > QUIZ_INTERVAL_MS;
  const nextQuizTime = lastQuizTime ? lastQuizMs + QUIZ_INTERVAL_MS : now;

  const handleStartQuiz = () => {
    if (!keyPoints || keyPoints.length === 0) {
      alert('You need to create some study notes first before taking a quiz!');
      return;
    }

    const questions = generateQuizFromKeyPoints(keyPoints);
    if (questions.length === 0) {
      alert('Not enough study material to generate a quiz. Add more notes!');
      return;
    }

    setQuizQuestions(questions);
    setIsQuizActive(true);
  };

  const handleQuizComplete = async (score: number, correctAnswers: number) => {
    try {
      await saveQuizResult.mutateAsync({
        score: BigInt(score),
        totalQuestions: BigInt(quizQuestions.length),
        correctAnswers: BigInt(correctAnswers),
      });
      setIsQuizActive(false);
      setQuizQuestions([]);
    } catch (error) {
      console.error('Failed to save quiz result:', error);
    }
  };

  if (quizzesLoading || keyPointsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isQuizActive) {
    return (
      <div className="max-w-2xl mx-auto">
        <QuizRunner questions={quizQuestions} onComplete={handleQuizComplete} />
      </div>
    );
  }

  const hasKeyPoints = keyPoints && keyPoints.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Quizzes</h1>
        <p className="text-muted-foreground">
          Test your knowledge with bi-weekly quizzes based on your study notes
        </p>
      </div>

      {/* Quiz Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Quiz Schedule
          </CardTitle>
          <CardDescription>
            Quizzes are available every 14 days to help you retain what you've learned
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isQuizDue ? (
            <Alert className="border-primary bg-primary/5">
              <BookOpen className="h-4 w-4" />
              <AlertDescription>
                <span className="font-semibold">A quiz is available now!</span> Test your knowledge and earn points.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Next quiz available {getTimeUntilNext(nextQuizTime)}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              <div className="text-sm text-muted-foreground">Study Material</div>
              <div className="text-2xl font-bold">
                {keyPoints?.length || 0} <span className="text-sm font-normal text-muted-foreground">key points</span>
              </div>
            </div>
            <Button
              onClick={handleStartQuiz}
              disabled={!isQuizDue || !hasKeyPoints}
              size="lg"
            >
              {!hasKeyPoints ? 'Add Study Notes First' : !isQuizDue ? 'Quiz Not Due Yet' : 'Start Quiz'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quiz History */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quiz History</h2>
        <QuizHistoryList quizzes={quizzes || []} />
      </div>
    </div>
  );
}
