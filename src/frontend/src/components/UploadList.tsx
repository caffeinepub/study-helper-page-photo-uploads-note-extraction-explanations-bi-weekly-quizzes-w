import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatTimestamp } from '../utils/time';
import { FileText, ChevronRight } from 'lucide-react';
import type { PageMetadata } from '../backend';

interface UploadListProps {
  pages: Array<[bigint, PageMetadata]>;
  onSelectPage: (pageId: number) => void;
}

export default function UploadList({ pages, onSelectPage }: UploadListProps) {
  // Sort by most recent first
  const sortedPages = [...pages].sort((a, b) => {
    return Number(b[1].createdAt - a[1].createdAt);
  });

  return (
    <div className="space-y-3">
      {sortedPages.map(([id, page]) => (
        <Card key={Number(id)} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-20 h-20 bg-muted rounded-lg overflow-hidden">
                <img
                  src={page.image.getDirectURL()}
                  alt={page.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{page.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {page.subject}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(page.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSelectPage(Number(id))}
                    className="flex-shrink-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
