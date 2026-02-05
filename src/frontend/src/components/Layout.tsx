import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { BookOpen, Upload, Trophy, BarChart3 } from 'lucide-react';
import { SiCaffeine } from 'react-icons/si';

interface LayoutProps {
  children: React.ReactNode;
  currentRoute: string;
  navigate: (route: string) => void;
}

export default function Layout({ children, currentRoute, navigate }: LayoutProps) {
  const { clear, identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate('/landing');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src="/assets/generated/study-logo.dim_512x512.png" 
                alt="ZenithStudy" 
                className="h-10 w-10"
              />
              <h1 className="text-2xl font-bold text-foreground">ZenithStudy</h1>
            </div>

            <nav className="hidden md:flex items-center gap-2">
              <Button
                variant={currentRoute === 'uploads' ? 'default' : 'ghost'}
                onClick={() => navigate('/uploads')}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                Uploads
              </Button>
              <Button
                variant={currentRoute === 'quizzes' ? 'default' : 'ghost'}
                onClick={() => navigate('/quizzes')}
                className="gap-2"
              >
                <BookOpen className="h-4 w-4" />
                Quizzes
              </Button>
              <Button
                variant={currentRoute === 'progress' ? 'default' : 'ghost'}
                onClick={() => navigate('/progress')}
                className="gap-2"
              >
                <BarChart3 className="h-4 w-4" />
                Progress
              </Button>
            </nav>

            <div className="flex items-center gap-4">
              {userProfile && (
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {userProfile.name}
                </span>
              )}
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>

          {/* Mobile navigation */}
          <nav className="md:hidden flex items-center gap-2 mt-4">
            <Button
              variant={currentRoute === 'uploads' ? 'default' : 'ghost'}
              onClick={() => navigate('/uploads')}
              size="sm"
              className="gap-2 flex-1"
            >
              <Upload className="h-4 w-4" />
              Uploads
            </Button>
            <Button
              variant={currentRoute === 'quizzes' ? 'default' : 'ghost'}
              onClick={() => navigate('/quizzes')}
              size="sm"
              className="gap-2 flex-1"
            >
              <BookOpen className="h-4 w-4" />
              Quizzes
            </Button>
            <Button
              variant={currentRoute === 'progress' ? 'default' : 'ghost'}
              onClick={() => navigate('/progress')}
              size="sm"
              className="gap-2 flex-1"
            >
              <BarChart3 className="h-4 w-4" />
              Progress
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-border mt-16 py-8 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026. Built with ❤️ using <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">caffeine.ai</a></p>
        </div>
      </footer>
    </div>
  );
}
