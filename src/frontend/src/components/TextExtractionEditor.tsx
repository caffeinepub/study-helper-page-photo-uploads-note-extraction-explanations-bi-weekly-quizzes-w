import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Save, Sparkles } from 'lucide-react';

interface TextExtractionEditorProps {
  pageId: number;
  existingExtraction?: {
    id: number;
    extractedText: string;
    keyPassages: string;
  } | null;
  onSave: (extractedText: string, keyPassages: string) => void;
  isSaving: boolean;
}

export default function TextExtractionEditor({
  pageId,
  existingExtraction,
  onSave,
  isSaving,
}: TextExtractionEditorProps) {
  const [extractedText, setExtractedText] = useState('');
  const [keyPassages, setKeyPassages] = useState('');

  useEffect(() => {
    if (existingExtraction) {
      setExtractedText(existingExtraction.extractedText);
      setKeyPassages(existingExtraction.keyPassages);
    }
  }, [existingExtraction]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(extractedText, keyPassages);
  };

  const hasContent = extractedText.trim() || keyPassages.trim();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Text Extraction</CardTitle>
        <CardDescription>
          Enter the text from the page or highlight key passages to generate study notes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="extracted-text">Extracted Text</Label>
            <Textarea
              id="extracted-text"
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder="Paste or type the text from the page here..."
              rows={8}
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="key-passages">Key Passages (one per line)</Label>
            <Textarea
              id="key-passages"
              value={keyPassages}
              onChange={(e) => setKeyPassages(e.target.value)}
              placeholder="• Important concept 1&#10;• Key formula or definition&#10;• Critical point to remember"
              rows={6}
            />
          </div>

          {existingExtraction && (
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertDescription>
                Extraction saved! You can now proceed to generate study notes below.
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" disabled={isSaving || !hasContent} className="w-full">
            {isSaving ? 'Saving...' : existingExtraction ? 'Update Extraction' : 'Save Extraction'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
