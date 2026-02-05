import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LandingPage from './pages/LandingPage';
import UploadsPage from './pages/UploadsPage';
import UploadDetailPage from './pages/UploadDetailPage';
import QuizzesPage from './pages/QuizzesPage';
import ProgressPage from './pages/ProgressPage';
import Layout from './components/Layout';
import ProfileSetupModal from './components/ProfileSetupModal';
import { useState, useEffect } from 'react';

type Route = 'landing' | 'uploads' | 'upload-detail' | 'quizzes' | 'progress';

function App() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  
  const [currentRoute, setCurrentRoute] = useState<Route>('landing');
  const [uploadDetailId, setUploadDetailId] = useState<number | null>(null);

  // Profile setup
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Simple hash-based routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) || '/';
      
      if (hash.startsWith('/upload/')) {
        const id = parseInt(hash.split('/')[2]);
        if (!isNaN(id)) {
          setCurrentRoute('upload-detail');
          setUploadDetailId(id);
          return;
        }
      }
      
      switch (hash) {
        case '/':
        case '/landing':
          setCurrentRoute(isAuthenticated ? 'uploads' : 'landing');
          break;
        case '/uploads':
          setCurrentRoute(isAuthenticated ? 'uploads' : 'landing');
          break;
        case '/quizzes':
          setCurrentRoute(isAuthenticated ? 'quizzes' : 'landing');
          break;
        case '/progress':
          setCurrentRoute(isAuthenticated ? 'progress' : 'landing');
          break;
        default:
          setCurrentRoute(isAuthenticated ? 'uploads' : 'landing');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAuthenticated]);

  // Navigate helper
  const navigate = (route: string) => {
    window.location.hash = route;
  };

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <>
      <Layout currentRoute={currentRoute} navigate={navigate}>
        {currentRoute === 'uploads' && <UploadsPage navigate={navigate} />}
        {currentRoute === 'upload-detail' && uploadDetailId && (
          <UploadDetailPage pageId={uploadDetailId} navigate={navigate} />
        )}
        {currentRoute === 'quizzes' && <QuizzesPage />}
        {currentRoute === 'progress' && <ProgressPage />}
      </Layout>
      
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}

export default App;
