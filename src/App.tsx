import { useEffect } from 'react';
import { useSessionStore } from './core/storage/sessionStore';
import { AppShell } from './components/layout/AppShell';
import { WelcomeScreen } from './components/intake/WelcomeScreen';
import { SmartIntake } from './components/intake/SmartIntake';
import { TestRunner } from './components/runner/TestRunner';
import { CompletionScreen } from './components/completion/CompletionScreen';
import { ProfessionalDashboard } from './components/professional/ProfessionalDashboard';

export function App() {
  const { hydrated, hydrate, view } = useSessionStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <AppShell>
      {!hydrated ? (
        <div className="py-16 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Cargando evaluación local...
        </div>
      ) : (
        <>
          {view === 'welcome' && <WelcomeScreen />}
          {view === 'intake' && <SmartIntake />}
          {view === 'runner' && <TestRunner />}
          {view === 'completion' && <CompletionScreen />}
          {view === 'professional' && <ProfessionalDashboard />}
        </>
      )}
    </AppShell>
  );
}

export default App;
