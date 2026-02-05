import { useState, useEffect } from 'react';
import { useGetUserPages, useAddTextExtraction, useGetUserKeyPoints, useAddKeyPoint } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2 } from 'lucide-react';
import TextExtractionEditor from '../components/TextExtractionEditor';
import NotesView from '../components/NotesView';
import { generateKeyPointsFromExtraction } from '../utils/noteGeneration';
import { formatTimestamp } from '../utils/time';

interface UploadDetailPageProps {
  pageId: number;
  navigate: (route: string) => void;
}

export default function UploadDetailPage({ pageId, navigate }: UploadDetailPageProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  
  const { data: pages, isLoading: pagesLoading } = useGetUserPages(principal);
  const { data: allKeyPoints, isLoading: keyPointsLoading } = useGetUserKeyPoints(principal);
  const addTextExtraction = useAddTextExtraction();
  const addKeyPoint = useAddKeyPoint();

  const [extractionData, setExtractionData] = useState<{
    id: number;
    extractedText: string;
    keyPassages: string;
  } | null>(null);
  const [generatedKeyPoints, setGeneratedKeyPoints] = useState<Array<[bigint, any]>>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const page = pages?.find(([id]) => Number(id) === pageId)?.[1];

  // Simulate loading extraction data (since backend doesn't have getTextExtractionByPageId)
  // In a real app, we'd fetch this from the backend
  useEffect(() => {
    // For now, we'll track extraction in component state
    // This is a workaround for the missing backend method
  }, [pageId]);

  const handleSaveExtraction = async (extractedText: string, keyPassages: string) => {
    try {
      const textId = await addTextExtraction.mutateAsync({
        pageId: BigInt(pageId),
        title: page?.title || 'Untitled',
        extractedText,
        keyPassages,
      });

      setExtractionData({
        id: Number(textId),
        extractedText,
        keyPassages,
      });

      // Auto-generate notes after saving extraction
      handleGenerateNotes(Number(textId), extractedText, keyPassages);
    } catch (error) {
      console.error('Failed to save extraction:', error);
    }
  };

  const handleGenerateNotes = async (textId: number, extractedText: string, keyPassages: string) => {
    setIsGenerating(true);
    try {
      const keyPoints = generateKeyPointsFromExtraction(extractedText, keyPassages);
      
      // Save each key point to backend
      const savedPoints: Array<[bigint, any]> = [];
      for (const point of keyPoints) {
        const id = await addKeyPoint.mutateAsync({
          textId: BigInt(textId),
          text: point.text,
          explanation: point.explanation,
        });
        savedPoints.push([id, {
          id,
          textId: BigInt(textId),
          author: principal!,
          text: point.text,
          explanation: point.explanation,
          createdAt: BigInt(Date.now() * 1000000),
        }]);
      }
      
      setGeneratedKeyPoints(savedPoints);
    } catch (error) {
      console.error('Failed to generate notes:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateNotes = () => {
    if (extractionData) {
      handleGenerateNotes(
        extractionData.id,
        extractionData.extractedText,
        extractionData.keyPassages
      );
    }
  };

  if (pagesLoading || keyPointsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Page not found</p>
        <Button onClick={() => navigate('/uploads')} className="mt-4">
          Back to Uploads
        </Button>
      </div>
    );
  }

  // Filter key points for this extraction
  const pageKeyPoints = extractionData
    ? allKeyPoints?.filter(([_, kp]) => Number(kp.textId) === extractionData.id) || []
    : generatedKeyPoints;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate('/uploads')} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Uploads
      </Button>

      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">{page.title}</h1>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{page.subject}</Badge>
            <span className="text-sm text-muted-foreground">
              Uploaded {formatTimestamp(page.createdAt)}
            </span>
          </div>
        </div>

        {/* Page Image */}
        <div className="bg-muted rounded-lg overflow-hidden">
          <img
            src={page.image.getDirectURL()}
            alt={page.title}
            className="w-full h-auto"
          />
        </div>

        {/* Text Extraction Editor */}
        <TextExtractionEditor
          pageId={pageId}
          existingExtraction={extractionData}
          onSave={handleSaveExtraction}
          isSaving={addTextExtraction.isPending}
        />

        {/* Generated Notes */}
        {(pageKeyPoints.length > 0 || isGenerating) && (
          <div>
            {isGenerating ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Generating study notes...</span>
              </div>
            ) : (
              <NotesView
                keyPoints={pageKeyPoints}
                sourceText={extractionData?.extractedText}
                onRegenerate={handleRegenerateNotes}
                isRegenerating={isGenerating}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
