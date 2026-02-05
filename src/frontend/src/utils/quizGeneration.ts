import type { KeyPoint } from '../backend';
import type { QuizQuestion } from '../components/QuizRunner';

export function generateQuizFromKeyPoints(
  keyPoints: Array<[bigint, KeyPoint]>
): QuizQuestion[] {
  if (keyPoints.length < 2) {
    return [];
  }

  const questions: QuizQuestion[] = [];
  const usedKeyPoints = new Set<number>();

  // Generate multiple choice questions
  keyPoints.forEach(([id, keyPoint], index) => {
    if (usedKeyPoints.has(index)) return;
    if (questions.length >= 10) return; // Limit to 10 questions

    // Create a question from the key point
    const question = createQuestionFromKeyPoint(keyPoint);
    
    // Get distractors from other key points
    const distractors = keyPoints
      .filter((_, i) => i !== index)
      .map(([_, kp]) => kp.text)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (distractors.length >= 2) {
      const correctAnswer = keyPoint.text;
      const options = [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);
      const correctIndex = options.indexOf(correctAnswer);

      questions.push({
        id: Number(id),
        question,
        options,
        correctAnswer: correctIndex,
        explanation: keyPoint.explanation || undefined,
      });

      usedKeyPoints.add(index);
    }
  });

  // Ensure we have at least 5 questions, or return what we have
  return questions.slice(0, Math.max(5, questions.length));
}

function createQuestionFromKeyPoint(keyPoint: KeyPoint): string {
  const text = keyPoint.text;
  
  // Try to create a fill-in-the-blank style question
  const words = text.split(/\s+/);
  
  if (words.length > 5) {
    // Remove a key word from the middle
    const keyWordIndex = Math.floor(words.length / 2);
    const keyWord = words[keyWordIndex];
    
    if (keyWord.length > 4) {
      return `Which concept completes this statement: "${text.replace(keyWord, '______')}"?`;
    }
  }
  
  // Fallback: create a "which statement is true" question
  return `Which of the following statements is correct?`;
}
