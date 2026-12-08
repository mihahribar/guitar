import { lazy, Suspense } from 'react';
import CAGEDVisualizer from '@/systems/caged/components/CAGEDVisualizer';
import { LoadingFallback } from '@/shared/components/LoadingFallback';
import { ErrorBoundary } from './app/ErrorBoundary';
import AppNavigation from './app/navigation/AppNavigation';
import { useNavigation } from './app/navigation/navigationContext';
import { NavigationProvider } from './app/navigation/NavigationProvider';
import { ThemeProvider } from './app/theme/ThemeProvider';

// Lazy load every page but CAGED for a smaller initial bundle
const RhythmPage = lazy(() => import('@/systems/rhythm-game/components/RhythmPage'));
const ThreeNpsPage = lazy(() => import('@/systems/three-nps/components/ThreeNpsPage'));
const TriadsPage = lazy(() => import('@/systems/triads/components/TriadsPage'));
const MetronomePage = lazy(() => import('@/systems/metronome/components/MetronomePage'));
const SeventhsPage = lazy(() => import('@/systems/sevenths/components/SeventhsPage'));
const ArpeggiosPage = lazy(() => import('@/systems/arpeggios/components/ArpeggiosPage'));
const ChordsPage = lazy(() => import('@/systems/chords/components/ChordsPage'));
const NotesPage = lazy(() => import('@/systems/notes/components/NotesPage'));
const FifthsPage = lazy(() => import('@/systems/fifths/components/FifthsPage'));
const ProgressionsPage = lazy(() => import('@/systems/progressions/components/ProgressionsPage'));

function AppContent() {
  const { currentPage } = useNavigation();

  return (
    <div className="min-h-screen md:flex bg-white dark:bg-gray-900 transition-colors duration-200">
      <AppNavigation />

      {/* min-w-0 lets wide content scroll inside main instead of pushing past the sidebar */}
      <main className="flex-1 min-w-0">
        {currentPage === 'caged' && (
          <ErrorBoundary componentName="CAGEDVisualizer">
            <CAGEDVisualizer />
          </ErrorBoundary>
        )}
        {currentPage === '3nps' && (
          <ErrorBoundary componentName="ThreeNpsPage">
            <Suspense fallback={<LoadingFallback message="Loading 3NPS..." size="large" />}>
              <ThreeNpsPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'triads' && (
          <ErrorBoundary componentName="TriadsPage">
            <Suspense fallback={<LoadingFallback message="Loading triads..." size="large" />}>
              <TriadsPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'sevenths' && (
          <ErrorBoundary componentName="SeventhsPage">
            <Suspense fallback={<LoadingFallback message="Loading 7ths..." size="large" />}>
              <SeventhsPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'arpeggios' && (
          <ErrorBoundary componentName="ArpeggiosPage">
            <Suspense fallback={<LoadingFallback message="Loading arpeggios..." size="large" />}>
              <ArpeggiosPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'chords' && (
          <ErrorBoundary componentName="ChordsPage">
            <Suspense fallback={<LoadingFallback message="Loading chords..." size="large" />}>
              <ChordsPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'fifths' && (
          <ErrorBoundary componentName="FifthsPage">
            <Suspense
              fallback={<LoadingFallback message="Loading circle of fifths..." size="large" />}
            >
              <FifthsPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'progressions' && (
          <ErrorBoundary componentName="ProgressionsPage">
            <Suspense fallback={<LoadingFallback message="Loading progressions..." size="large" />}>
              <ProgressionsPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'rhythm' && (
          <ErrorBoundary componentName="RhythmPage">
            <Suspense fallback={<LoadingFallback message="Loading rhythm game..." size="large" />}>
              <RhythmPage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'metronome' && (
          <ErrorBoundary componentName="MetronomePage">
            <Suspense fallback={<LoadingFallback message="Loading metronome..." size="large" />}>
              <MetronomePage />
            </Suspense>
          </ErrorBoundary>
        )}
        {currentPage === 'notes' && (
          <ErrorBoundary componentName="NotesPage">
            <Suspense fallback={<LoadingFallback message="Loading notes..." size="large" />}>
              <NotesPage />
            </Suspense>
          </ErrorBoundary>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <NavigationProvider>
        <AppContent />
      </NavigationProvider>
    </ThemeProvider>
  );
}

export default App;
