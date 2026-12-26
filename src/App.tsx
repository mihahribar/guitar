import { lazy, Suspense, type ComponentType } from 'react';
import CAGEDVisualizer from '@/systems/caged/components/CAGEDVisualizer';
import { LoadingFallback } from './app/LoadingFallback';
import { ErrorBoundary } from './app/ErrorBoundary';
import AppNavigation from './app/navigation/AppNavigation';
import PageHeading from './app/navigation/PageHeading';
import SeeAlsoMenu from './app/navigation/SeeAlsoMenu';
import ShareButton from './app/navigation/ShareButton';
import { useNavigation } from './app/navigation/navigationContext';
import type { AppPage } from './app/navigation/pages';
import SessionBar from './app/practice/SessionBar';
import { PracticeSessionProvider } from './app/practice/PracticeSessionProvider';
import { NavigationProvider } from './app/navigation/NavigationProvider';
import { ThemeProvider } from './app/theme/ThemeProvider';
import { HandednessProvider } from './app/handedness/HandednessProvider';
import { FretCountProvider } from './app/fretCount/FretCountProvider';

// Lazy load every page but CAGED for a smaller initial bundle
const PAGES: Record<AppPage, { Component: ComponentType; name: string; loading: string }> = {
  caged: { Component: CAGEDVisualizer, name: 'CAGEDVisualizer', loading: 'Loading CAGED...' },
  '3nps': {
    Component: lazy(() => import('@/systems/three-nps/components/ThreeNpsPage')),
    name: 'ThreeNpsPage',
    loading: 'Loading 3NPS...',
  },
  triads: {
    Component: lazy(() => import('@/systems/triads/components/TriadsPage')),
    name: 'TriadsPage',
    loading: 'Loading triads...',
  },
  sevenths: {
    Component: lazy(() => import('@/systems/sevenths/components/SeventhsPage')),
    name: 'SeventhsPage',
    loading: 'Loading 7ths...',
  },
  arpeggios: {
    Component: lazy(() => import('@/systems/arpeggios/components/ArpeggiosPage')),
    name: 'ArpeggiosPage',
    loading: 'Loading arpeggios...',
  },
  chords: {
    Component: lazy(() => import('@/systems/chords/components/ChordsPage')),
    name: 'ChordsPage',
    loading: 'Loading chords...',
  },
  fifths: {
    Component: lazy(() => import('@/systems/fifths/components/FifthsPage')),
    name: 'FifthsPage',
    loading: 'Loading circle of fifths...',
  },
  progressions: {
    Component: lazy(() => import('@/systems/progressions/components/ProgressionsPage')),
    name: 'ProgressionsPage',
    loading: 'Loading progressions...',
  },
  rhythm: {
    Component: lazy(() => import('@/systems/rhythm-game/components/RhythmPage')),
    name: 'RhythmPage',
    loading: 'Loading rhythm game...',
  },
  metronome: {
    Component: lazy(() => import('@/systems/metronome/components/MetronomePage')),
    name: 'MetronomePage',
    loading: 'Loading metronome...',
  },
  notes: {
    Component: lazy(() => import('@/systems/notes/components/NotesPage')),
    name: 'NotesPage',
    loading: 'Loading notes...',
  },
  find: {
    Component: lazy(() => import('@/systems/find-notes/components/FindNotesPage')),
    name: 'FindNotesPage',
    loading: 'Loading the note game...',
  },
  intervals: {
    Component: lazy(() => import('@/systems/intervals/components/IntervalsPage')),
    name: 'IntervalsPage',
    loading: 'Loading intervals...',
  },
  scales: {
    Component: lazy(() => import('@/systems/scales/components/ScalesPage')),
    name: 'ScalesPage',
    loading: 'Loading scales...',
  },
  practice: {
    Component: lazy(() => import('./app/practice/PracticePage')),
    name: 'PracticePage',
    loading: 'Loading your practice...',
  },
};

function AppContent() {
  const { currentPage, visit } = useNavigation();
  const page = PAGES[currentPage];

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <AppNavigation />

      {/* min-w-0 lets wide content scroll inside main instead of pushing past the sidebar.
          It can take focus because the bar's buttons go away when a practice session ends */}
      <main tabIndex={-1} className="flex flex-1 min-w-0 flex-col focus:outline-none">
        {/* Desktop: page header, level with the sidebar's logo row; mobile has its top bar.
            While the session bar (z-40) follows it, the header goes above, so its menus open over
            the bar. Otherwise a tall info overlay may cover the header */}
        <header className="has-[~[data-session-bar]]:relative has-[~[data-session-bar]]:z-[45] hidden md:flex items-center h-14 px-6 border-b border-gray-200 dark:border-gray-700">
          <PageHeading />
          <div className="ml-auto flex items-center gap-2">
            <ShareButton />
            <SeeAlsoMenu />
          </div>
        </header>
        <SessionBar />
        <div className="flex-1">
          <ErrorBoundary key={visit} componentName={page.name}>
            <Suspense fallback={<LoadingFallback message={page.loading} />}>
              <page.Component />
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <HandednessProvider>
        <FretCountProvider>
          <NavigationProvider>
            <PracticeSessionProvider>
              <AppContent />
            </PracticeSessionProvider>
          </NavigationProvider>
        </FretCountProvider>
      </HandednessProvider>
    </ThemeProvider>
  );
}

export default App;
