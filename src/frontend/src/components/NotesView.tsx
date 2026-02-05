import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Lightbulb, FileText, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { KeyPoint } from '../backend';

interface NotesViewProps {
  keyPoints: Array<[bigint, KeyPoint]>;
  sourceText?: string;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

export default function NotesView({ keyPoints, sourceText, onRegenerate, isRegenerating }: NotesViewProps) {
  const [isSourceOpen, setIsSourceOpen] = useState(false);

  if (keyPoints.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-chart-4" />
              Study Notes
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={onRegenerate}
              disabled={isRegenerating}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
              Regenerate
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Key Points Section */}
          <div>
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <Badge variant="default">Key Points</Badge>
            </h3>
            <ul className="space-y-3">
              {keyPoints.map(([id, point]) => (
                <li key={Number(id)} className="flex gap-3">
                  <span className="text-primary font-bold mt-1">•</span>
                  <div className="flex-1">
                    <p className="text-foreground font-medium">{point.text}</p>
                    {point.explanation && (
                      <p className="text-muted-foreground text-sm mt-1">{point.explanation}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Source Text (Collapsible) */}
          {sourceText && (
            <Collapsible open={isSourceOpen} onOpenChange={setIsSourceOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between">
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Source Text
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isSourceOpen ? 'rotate-180' : ''}`} />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap font-mono">
                    {sourceText}
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
