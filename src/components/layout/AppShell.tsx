import type { ReactNode } from 'react';
import { Moon, Sun, Type, PauseCircle, ShieldCheck, Home } from 'lucide-react';
import { useSessionStore } from '../../core/storage/sessionStore';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { preferences, togglePreference, view, setView } = useSessionStore();

  const rootClasses = [
    'min-h-screen flex flex-col transition-colors',
    preferences.darkMode ? 'dark' : '',
    preferences.largeText ? 'text-lg-mode' : '',
    preferences.reducedMotion ? 'reduced-motion' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={rootClasses}
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-main)' }}
    >
      <header
        className="border-b sticky top-0 z-30 backdrop-blur-sm"
        style={{
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('welcome')}
              className="flex items-center gap-2 text-left rounded-lg px-2 py-1 hover:opacity-85 cursor-pointer"
              title="Volver al inicio"
            >
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white font-semibold text-sm"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Home className="w-4 h-4" />
              </span>
              <div>
                <div className="font-semibold text-sm sm:text-base leading-tight">
                  Suite Orientativa TEA y Comorbilidades
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Evaluación gratuita · 100% local y privada (Argentina)
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="hidden md:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border"
              style={{
                borderColor: 'var(--border-color)',
                color: 'var(--text-muted)',
              }}
              title="Sus respuestas se guardan únicamente en este dispositivo"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Sin servidor · Ley 25.326
            </span>

            <button
              type="button"
              onClick={() => togglePreference('largeText')}
              aria-pressed={preferences.largeText}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: preferences.largeText ? 'var(--accent-soft)' : 'transparent',
              }}
              title="Agrandar texto"
            >
              <Type className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Texto grande</span>
            </button>

            <button
              type="button"
              onClick={() => togglePreference('reducedMotion')}
              aria-pressed={preferences.reducedMotion}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: preferences.reducedMotion ? 'var(--accent-soft)' : 'transparent',
              }}
              title="Reducir animaciones"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sin animaciones</span>
            </button>

            <button
              type="button"
              onClick={() => togglePreference('darkMode')}
              aria-pressed={preferences.darkMode}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--border-color)' }}
              title="Cambiar tema claro/oscuro"
            >
              {preferences.darkMode ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span className="sr-only">Cambiar tema</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
        {children}
      </main>

      <footer
        className="border-t py-4 px-4 text-xs text-center"
        style={{
          borderColor: 'var(--border-color)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="max-w-4xl mx-auto space-y-1">
          <p>
            Herramienta gratuita de pre-diagnóstico orientativo. No sustituye una evaluación clínica presencial ni emite diagnósticos médicos o psicológicos.
          </p>
          {view !== 'professional' && (
            <p>
              Los resultados técnicos están pensados para su lectura conjunta con un/a psicólogo/a matriculado/a.
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
