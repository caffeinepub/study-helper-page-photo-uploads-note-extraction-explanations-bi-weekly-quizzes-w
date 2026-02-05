import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { BookOpen, Upload, Trophy, BarChart3, Sparkles } from 'lucide-react';

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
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
            <Button onClick={login} disabled={isLoggingIn}>
              {isLoggingIn ? 'Logging in...' : 'Login'}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              Smart Study Assistant
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground leading-tight">
              Transform Your Study Notes Into Success
            </h2>
            <p className="text-lg text-muted-foreground">
              Upload photos of your book pages, extract key points, generate clear explanations, 
              and track your progress with bi-weekly quizzes.
            </p>
            <Button size="lg" onClick={login} disabled={isLoggingIn} className="gap-2">
              {isLoggingIn ? 'Logging in...' : 'Get Started Free'}
            </Button>
          </div>
          <div className="relative">
            <img 
              src="/assets/generated/landing-hero.dim_1400x800.png" 
              alt="Study with books and notes"
              className="w-full rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Everything You Need to Study Smarter</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-card p-6 rounded-xl border border-border">
              <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <h4 className="font-semibold text-lg mb-2">Upload Pages</h4>
              <p className="text-muted-foreground text-sm">
                Snap photos of your textbook pages and upload them instantly
              </p>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border">
              <div className="h-12 w-12 bg-chart-2/10 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-chart-2" />
              </div>
              <h4 className="font-semibold text-lg mb-2">Extract & Organize</h4>
              <p className="text-muted-foreground text-sm">
                Highlight key passages and generate organized study notes
              </p>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border">
              <div className="h-12 w-12 bg-chart-4/10 rounded-lg flex items-center justify-center mb-4">
                <Trophy className="h-6 w-6 text-chart-4" />
              </div>
              <h4 className="font-semibold text-lg mb-2">Take Quizzes</h4>
              <p className="text-muted-foreground text-sm">
                Test your knowledge with bi-weekly quizzes based on your notes
              </p>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border">
              <div className="h-12 w-12 bg-chart-1/10 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6 text-chart-1" />
              </div>
              <h4 className="font-semibold text-lg mb-2">Track Progress</h4>
              <p className="text-muted-foreground text-sm">
                Monitor your performance with points and detailed analytics
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h3 className="text-3xl font-bold mb-4">Ready to Ace Your Exams?</h3>
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
          Join students who are studying smarter with organized notes and regular practice quizzes.
        </p>
        <Button size="lg" onClick={login} disabled={isLoggingIn}>
          {isLoggingIn ? 'Logging in...' : 'Start Studying Now'}
        </Button>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026. Built with ❤️ using <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">caffeine.ai</a></p>
        </div>
      </footer>
    </div>
  );
}
