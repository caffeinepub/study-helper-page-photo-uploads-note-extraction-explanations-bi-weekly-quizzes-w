interface GeneratedKeyPoint {
  text: string;
  explanation: string;
}

export function generateKeyPointsFromExtraction(
  extractedText: string,
  keyPassages: string
): GeneratedKeyPoint[] {
  const keyPoints: GeneratedKeyPoint[] = [];

  // Process key passages first (higher priority)
  if (keyPassages.trim()) {
    const passages = keyPassages
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0)
      .map(p => p.replace(/^[•\-*]\s*/, '')); // Remove bullet points

    passages.forEach(passage => {
      if (passage.length > 10) {
        keyPoints.push({
          text: passage,
          explanation: generateExplanation(passage, extractedText),
        });
      }
    });
  }

  // If we have fewer than 3 key points, extract from main text
  if (keyPoints.length < 3 && extractedText.trim()) {
    const sentences = extractedText
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 20 && s.length < 200);

    // Take important-looking sentences (containing keywords)
    const importantSentences = sentences.filter(s => 
      /\b(important|key|critical|essential|fundamental|main|primary|significant|note|remember)\b/i.test(s) ||
      /\b(is|are|means|refers to|defined as|consists of)\b/i.test(s)
    );

    const additionalPoints = importantSentences
      .slice(0, 5 - keyPoints.length)
      .map(sentence => ({
        text: sentence,
        explanation: generateExplanation(sentence, extractedText),
      }));

    keyPoints.push(...additionalPoints);
  }

  // Deduplicate similar points
  const uniquePoints = keyPoints.filter((point, index, self) => 
    index === self.findIndex(p => 
      similarity(p.text.toLowerCase(), point.text.toLowerCase()) < 0.8
    )
  );

  return uniquePoints.slice(0, 10); // Limit to 10 key points
}

function generateExplanation(keyPoint: string, context: string): string {
  // Simple explanation generation based on context
  const contextSentences = context
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  // Find sentences that contain words from the key point
  const keyWords = keyPoint
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 4);

  const relevantSentences = contextSentences.filter(s => 
    keyWords.some(word => s.toLowerCase().includes(word))
  );

  if (relevantSentences.length > 1) {
    // Return a sentence that's different from the key point itself
    const explanation = relevantSentences.find(s => 
      similarity(s.toLowerCase(), keyPoint.toLowerCase()) < 0.7
    );
    if (explanation) {
      return explanation;
    }
  }

  // Fallback: generate a simple explanation
  return `This concept relates to the main topic and is important for understanding the material.`;
}

function similarity(str1: string, str2: string): number {
  const words1 = new Set(str1.split(/\s+/));
  const words2 = new Set(str2.split(/\s+/));
  
  const intersection = new Set([...words1].filter(w => words2.has(w)));
  const union = new Set([...words1, ...words2]);
  
  return intersection.size / union.size;
}
