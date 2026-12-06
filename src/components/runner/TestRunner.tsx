import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Save, SkipForward } from 'lucide-react';
import { BLOCKS, INSTRUMENTS_BY_ID } from '../../core/instruments/registry';
import {
  getActiveInstrumentsForSession,
  useSessionStore,
} from '../../core/storage/sessionStore';
import type { InstrumentDefinition, InstrumentItem } from '../../core/types';
import { BlockBreakScreen } from './BlockBreakScreen';
import { CrisisBanner } from './CrisisBanner';
import { DualMatrixQuestion } from './DualMatrixQuestion';
import { ItqClinicalCheckQuestion } from './ItqClinicalCheckQuestion';
import { ItqTraumaGate } from './ItqTraumaGate';
import { LikertQuestion } from './LikertQuestion';
import { WfirsQuestion } from './WfirsQuestion';
import { YesNoQuestion } from './YesNoQuestion';

function getFilteredItems(
  inst: InstrumentDefinition,
  currentlyWorking: boolean,
  currentlyStudying: boolean
): InstrumentItem[] {
  if (inst.id !== 'wfirss') return inst.items;
  return inst.items.filter((item) => {
    if (item.subscale === 'trabajo' && !currentlyWorking) return false;
    if (item.subscale === 'estudio' && !currentlyStudying) return false;
    return true;
  });
}

export function TestRunner() {
  const {
    session,
    runnerPos,
    setRunnerPos,
    setView,
    setStandardAnswer,
    setWfirsAnswer,
    setLsasAnswer,
    setItqExposure,
    setItqItemAnswer,
    setItqImpairmentCheck,
    markInstrumentSkipped,
    completeEvaluation,
  } = useSessionStore();

  const activeIds = useMemo(() => getActiveInstrumentsForSession(session), [session]);
  const currentId = activeIds[runnerPos.instrumentIndex];
  const currentInst = currentId ? INSTRUMENTS_BY_ID[currentId] : undefined;

  const [extraStep, setExtraStep] = useState<
    null | 'phq9_q10' | 'itq_ptsd_check' | 'itq_dso_check'
  >(null);

  const items = useMemo(
    () =>
      currentInst
        ? getFilteredItems(
            currentInst,
            session.intake.currentlyWorking,
            session.intake.currentlyStudying
          )
        : [],
    [currentInst, session.intake.currentlyWorking, session.intake.currentlyStudying]
  );

  const currentItem = items[runnerPos.itemIndex];

  // Overall progress calculation
  const { totalSteps, completedSteps } = useMemo(() => {
    let total = 0;
    let done = 0;
    for (const id of activeIds) {
      const inst = INSTRUMENTS_BY_ID[id];
      const filtered = getFilteredItems(
        inst,
        session.intake.currentlyWorking,
        session.intake.currentlyStudying
      );
      total += filtered.length;
      if (id === 'wfirss') {
        done += filtered.filter((it) => session.answers.wfirss[it.id] !== undefined).length;
      } else if (id === 'lsassr') {
        done += filtered.filter((it) => {
          const v = session.answers.lsassr[it.id];
          return v && v.fear >= 0 && v.avoidance >= 0;
        }).length;
      } else if (id === 'itq') {
        if (session.answers.itq.hasTraumaExposure === false) {
          done += filtered.length;
        } else {
          done += filtered.filter((it) => session.answers.itq.items[it.id] !== undefined).length;
        }
      } else {
        const ans = session.answers[id];
        done += filtered.filter((it) => ans[it.id] !== undefined).length;
      }
    }
    return { totalSteps: total, completedSteps: done };
  }, [activeIds, session]);

  const advanceInstrument = () => {
    setExtraStep(null);
    const nextIdx = runnerPos.instrumentIndex + 1;
    if (nextIdx >= activeIds.length) {
      completeEvaluation();
      return;
    }
    const nextId = activeIds[nextIdx]!;
    const nextInst = INSTRUMENTS_BY_ID[nextId];
    const crossedBlock =
      currentInst && nextInst.block !== currentInst.block ? currentInst.block : null;

    setRunnerPos({
      instrumentIndex: nextIdx,
      itemIndex: 0,
      showingBreakAfterBlock: crossedBlock,
    });
  };

  const isCurrentItemComplete = (): boolean => {
    if (!currentInst) return false;
    if (extraStep === 'phq9_q10') {
      return session.answers.phq9['phq9_q10'] !== undefined;
    }
    if (extraStep === 'itq_ptsd_check') {
      return session.answers.itq.ptsdImpairmentCheck !== undefined;
    }
    if (extraStep === 'itq_dso_check') {
      return session.answers.itq.dsoImpairmentCheck !== undefined;
    }
    if (!currentItem) return false;

    if (currentInst.id === 'wfirss') {
      return session.answers.wfirss[currentItem.id] !== undefined;
    }
    if (currentInst.id === 'lsassr') {
      const v = session.answers.lsassr[currentItem.id];
      return Boolean(v && v.fear >= 0 && v.avoidance >= 0);
    }
    if (currentInst.id === 'itq') {
      const v = session.answers.itq.items[currentItem.id];
      if (!v) return false;
      if (currentItem.clinicalCheckPrompt && v.score >= 2) {
        return v.clinicalCheck !== undefined;
      }
      return true;
    }
    return session.answers[currentInst.id][currentItem.id] !== undefined;
  };

  const handleNext = () => {
    if (!currentInst || !isCurrentItemComplete()) return;

    if (extraStep === 'phq9_q10') {
      advanceInstrument();
      return;
    }
    if (extraStep === 'itq_ptsd_check') {
      setExtraStep(null);
      setRunnerPos({ itemIndex: runnerPos.itemIndex + 1 });
      return;
    }
    if (extraStep === 'itq_dso_check') {
      advanceInstrument();
      return;
    }

    // Check ITQ P9 -> conditional PTSD impairment check
    if (currentInst.id === 'itq' && currentItem?.id === 'itq_p9') {
      const itqMap = session.answers.itq.items;
      const needsPtsdCheck =
        (itqMap['itq_p7']?.score ?? 0) >= 2 ||
        (itqMap['itq_p8']?.score ?? 0) >= 2 ||
        (itqMap['itq_p9']?.score ?? 0) >= 2;
      if (needsPtsdCheck) {
        setExtraStep('itq_ptsd_check');
        return;
      }
    }

    // Check ITQ C9 -> conditional DSO impairment check
    if (currentInst.id === 'itq' && currentItem?.id === 'itq_c9') {
      const itqMap = session.answers.itq.items;
      const needsDsoCheck =
        (itqMap['itq_c7']?.score ?? 0) >= 2 ||
        (itqMap['itq_c8']?.score ?? 0) >= 2 ||
        (itqMap['itq_c9']?.score ?? 0) >= 2;
      if (needsDsoCheck) {
        setExtraStep('itq_dso_check');
        return;
      }
    }

    // Last item in instrument?
    if (runnerPos.itemIndex + 1 >= items.length) {
      if (currentInst.id === 'phq9' && currentInst.functionalFollowUp) {
        const anyPositive = currentInst.items.some(
          (it) => (session.answers.phq9[it.id] ?? 0) > 0
        );
        if (anyPositive) {
          setExtraStep('phq9_q10');
          return;
        }
      }
      advanceInstrument();
      return;
    }

    setRunnerPos({ itemIndex: runnerPos.itemIndex + 1 });
  };

  const handleBack = () => {
    if (extraStep === 'phq9_q10' || extraStep === 'itq_ptsd_check' || extraStep === 'itq_dso_check') {
      setExtraStep(null);
      return;
    }
    if (runnerPos.itemIndex > 0) {
      setRunnerPos({ itemIndex: runnerPos.itemIndex - 1 });
      return;
    }
    if (runnerPos.instrumentIndex > 0) {
      const prevIdx = runnerPos.instrumentIndex - 1;
      const prevInst = INSTRUMENTS_BY_ID[activeIds[prevIdx]!];
      const prevItems = getFilteredItems(
        prevInst,
        session.intake.currentlyWorking,
        session.intake.currentlyStudying
      );
      setRunnerPos({
        instrumentIndex: prevIdx,
        itemIndex: Math.max(0, prevItems.length - 1),
        showingBreakAfterBlock: null,
      });
    } else {
      setView('intake');
    }
  };

  // Keyboard shortcuts: 1..7 selects option, Enter advances, ArrowLeft goes back
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (runnerPos.showingBreakAfterBlock) return;
      if (!currentInst || !currentItem) return;

      if (e.key === 'Enter' && isCurrentItemComplete()) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
        return;
      }

      const num = Number(e.key);
      if (!Number.isInteger(num) || num < 1 || num > 7) return;
      if (extraStep) return;

      if (currentInst.id === 'itq' && session.answers.itq.hasTraumaExposure === null) return;

      const options = currentItem.options ?? currentInst.defaultOptions;
      if (currentInst.responseFormat === 'likert' || currentInst.responseFormat === 'yesno') {
        const opt = options[num - 1];
        if (opt) {
          setStandardAnswer(
            currentInst.id as Exclude<typeof currentInst.id, 'wfirss' | 'lsassr' | 'itq'>,
            currentItem.id,
            opt.value
          );
        }
      } else if (currentInst.responseFormat === 'wfirs') {
        if (num === 5) setWfirsAnswer(currentItem.id, 'na');
        else {
          const opt = options[num - 1];
          if (opt) setWfirsAnswer(currentItem.id, opt.value);
        }
      } else if (currentInst.responseFormat === 'itq') {
        const opt = options[num - 1];
        if (opt) {
          const prev = session.answers.itq.items[currentItem.id];
          setItqItemAnswer(currentItem.id, {
            score: opt.value,
            clinicalCheck: opt.value >= 2 ? prev?.clinicalCheck : undefined,
          });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (runnerPos.showingBreakAfterBlock) {
    return (
      <BlockBreakScreen
        completedBlockId={runnerPos.showingBreakAfterBlock}
        onContinue={() => setRunnerPos({ showingBreakAfterBlock: null })}
        onPauseToWelcome={() => {
          setRunnerPos({ showingBreakAfterBlock: null });
          setView('welcome');
        }}
      />
    );
  }

  if (!currentInst) {
    return (
      <div className="text-center py-12 space-y-4">
        <p>No hay cuestionarios activos configurados.</p>
        <button
          type="button"
          onClick={() => setView('welcome')}
          className="px-4 py-2 rounded-xl text-white cursor-pointer"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  const blockMeta = BLOCKS.find((b) => b.id === currentInst.block);
  const overallPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const showPhq9CrisisBanner =
    currentInst.id === 'phq9' && (session.answers.phq9['phq9_9'] ?? 0) > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Progress & Context Header */}
      <div
        className="rounded-2xl border p-4 sm:p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold" style={{ color: 'var(--accent)' }}>
            {blockMeta?.title}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            Cuestionario {runnerPos.instrumentIndex + 1} de {activeIds.length} · Progreso total {overallPct}%
          </span>
        </div>

        <div
          className="w-full h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-muted)' }}
          role="progressbar"
          aria-valuenow={overallPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full transition-all"
            style={{ width: `${overallPct}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div>
            <h1 className="font-bold text-base sm:text-lg">{currentInst.name}</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {currentInst.instructions}
            </p>
          </div>
          {currentInst.timeframeLabel && (
            <span
              className="text-xs font-medium px-2.5 py-1 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              Marco: {currentInst.timeframeLabel}
            </span>
          )}
        </div>
      </div>

      {showPhq9CrisisBanner && <CrisisBanner />}

      {/* Question Card */}
      <div
        className="rounded-2xl border p-5 sm:p-7 space-y-6 shadow-sm"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        {currentInst.id === 'itq' && session.answers.itq.hasTraumaExposure === null ? (
          <ItqTraumaGate
            onSelectYes={(desc) => setItqExposure(true, desc)}
            onSelectNo={() => {
              setItqExposure(false);
              advanceInstrument();
            }}
          />
        ) : extraStep === 'phq9_q10' && currentInst.functionalFollowUp ? (
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
              Pregunta adicional de funcionamiento (PHQ-9)
            </div>
            <h2 className="text-lg sm:text-xl font-medium">
              {currentInst.functionalFollowUp.prompt}
            </h2>
            <LikertQuestion
              options={currentInst.functionalFollowUp.options}
              selectedValue={session.answers.phq9['phq9_q10']}
              onSelect={(v) => setStandardAnswer('phq9', 'phq9_q10', v)}
            />
          </div>
        ) : (extraStep === 'itq_ptsd_check' || extraStep === 'itq_dso_check') &&
          currentInst.itqBlockChecks ? (
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
              Verificación clínica de impacto funcional (ITQ)
            </div>
            <h2 className="text-base sm:text-lg font-medium">
              {extraStep === 'itq_ptsd_check'
                ? currentInst.itqBlockChecks.ptsdCheckPrompt
                : currentInst.itqBlockChecks.dsoCheckPrompt}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(['yes', 'no'] as const).map((choice) => {
                const currentChoice =
                  extraStep === 'itq_ptsd_check'
                    ? session.answers.itq.ptsdImpairmentCheck
                    : session.answers.itq.dsoImpairmentCheck;
                const active = currentChoice === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() =>
                      setItqImpairmentCheck(
                        extraStep === 'itq_ptsd_check' ? 'ptsd' : 'dso',
                        choice
                      )
                    }
                    className="px-4 py-3.5 rounded-xl border font-medium text-sm cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-page)',
                    }}
                  >
                    {choice === 'yes' ? 'Sí' : 'No'}
                  </button>
                );
              })}
            </div>
          </div>
        ) : currentItem ? (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>
                  {currentItem.section ? currentItem.section : currentInst.code}
                </span>
                <span>
                  Pregunta {runnerPos.itemIndex + 1} de {items.length}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-medium leading-snug">
                {currentItem.text}
              </h2>
            </div>

            {currentInst.responseFormat === 'likert' && (
              <LikertQuestion
                options={currentItem.options ?? currentInst.defaultOptions}
                selectedValue={
                  session.answers[
                    currentInst.id as Exclude<typeof currentInst.id, 'wfirss' | 'lsassr' | 'itq'>
                  ][currentItem.id]
                }
                onSelect={(val) =>
                  setStandardAnswer(
                    currentInst.id as Exclude<typeof currentInst.id, 'wfirss' | 'lsassr' | 'itq'>,
                    currentItem.id,
                    val
                  )
                }
              />
            )}

            {currentInst.responseFormat === 'yesno' && (
              <YesNoQuestion
                options={currentInst.defaultOptions}
                selectedValue={
                  session.answers[
                    currentInst.id as Exclude<typeof currentInst.id, 'wfirss' | 'lsassr' | 'itq'>
                  ][currentItem.id]
                }
                onSelect={(val) =>
                  setStandardAnswer(
                    currentInst.id as Exclude<typeof currentInst.id, 'wfirss' | 'lsassr' | 'itq'>,
                    currentItem.id,
                    val
                  )
                }
              />
            )}

            {currentInst.responseFormat === 'dual_matrix' && currentInst.secondaryOptions && (
              <DualMatrixQuestion
                fearOptions={currentInst.defaultOptions}
                avoidanceOptions={currentInst.secondaryOptions}
                value={session.answers.lsassr[currentItem.id]}
                onChange={(val) => setLsasAnswer(currentItem.id, val)}
              />
            )}

            {currentInst.responseFormat === 'wfirs' && (
              <WfirsQuestion
                options={currentInst.defaultOptions}
                selectedValue={session.answers.wfirss[currentItem.id]}
                onSelect={(val) => setWfirsAnswer(currentItem.id, val)}
              />
            )}

            {currentInst.responseFormat === 'itq' && (
              <ItqClinicalCheckQuestion
                options={currentInst.defaultOptions}
                value={session.answers.itq.items[currentItem.id]}
                clinicalCheckPrompt={currentItem.clinicalCheckPrompt}
                onChange={(val) => setItqItemAnswer(currentItem.id, val)}
              />
            )}
          </>
        ) : null}

        {/* Navigation footer */}
        {!(currentInst.id === 'itq' && session.answers.itq.hasTraumaExposure === null) && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <ArrowLeft className="w-4 h-4" />
                Anterior
              </button>

              <button
                type="button"
                onClick={() => setView('welcome')}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
                title="Guardar progreso local y pausar"
              >
                <Save className="w-3.5 h-3.5" />
                Pausar
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  markInstrumentSkipped(currentInst.id);
                  advanceInstrument();
                }}
                className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs cursor-pointer hover:underline"
                style={{ color: 'var(--text-muted)' }}
              >
                <SkipForward className="w-3.5 h-3.5" />
                Omitir este test
              </button>

              <button
                type="button"
                disabled={!isCurrentItemComplete()}
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {runnerPos.instrumentIndex + 1 === activeIds.length &&
                runnerPos.itemIndex + 1 >= items.length &&
                extraStep !== null
                  ? 'Finalizar evaluación'
                  : 'Siguiente'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
