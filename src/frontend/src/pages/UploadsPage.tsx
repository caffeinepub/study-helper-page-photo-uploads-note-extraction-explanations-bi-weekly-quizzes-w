import { useGetUserPages } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import UploadForm from '../components/UploadForm';
import UploadList from '../components/UploadList';
import EmptyState from '../components/EmptyState';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface UploadsPageProps {
  navigate: (route: string) => void;
}

export default function UploadsPage({ navigate }: UploadsPageProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  
  const { data: pages, isLoading } = useGetUserPages(principal);

  const handleSelectPage = (pageId: number) => {
    navigate(`/upload/${pageId}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const hasPages = pages && pages.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">My Uploads</h1>
        <p className="text-muted-foreground">
          Upload photos of your book pages to create study notes and quizzes
        </p>
      </div>

      <UploadForm />

      {hasPages ? (
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Pages ({pages.length})</h2>
          <UploadList pages={pages} onSelectPage={handleSelectPage} />
        </div>
      ) : (
        <EmptyState
          imageSrc="/assets/generated/empty-uploads.dim_900x600.png"
          title="No uploads yet"
          description="Upload your first book page to start creating study notes and taking quizzes"
          action={
            <Button onClick={() => document.getElementById('file-input')?.click()}>
              Upload Your First Page
            </Button>
          }
        />
      )}
    </div>
  );
}
