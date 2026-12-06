import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from '../../App';
import { hashPin, useSessionStore } from '../../core/storage/sessionStore';
import { createEmptySession } from '../fixtures';

describe('Suite UI & Clinical Safety Integration', () => {
  beforeEach(async () => {
    localStorage.clear();
    await useSessionStore.getState().resetEvaluation();
  });

  it('shows conditional ITQ clinical check only when rating >= 2', async () => {
    const base = createEmptySession();
    base.config.enabledInstruments = ['itq'];
    base.answers.itq.hasTraumaExposure = true;

    useSessionStore.setState({
      hydrated: true,
      hasSavedSession: true,
      session: base,
      view: 'runner',
      runnerPos: { instrumentIndex: 0, itemIndex: 0, showingBreakAfterBlock: null },
    });

    render(<App />);

    // Select 1 (Poco) -> no clinical check box, Siguiente enabled
    fireEvent.click(screen.getByRole('radio', { name: /Poco/i }));
    expect(screen.queryByTestId('itq-clinical-check-box')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Siguiente/i })).not.toBeDisabled();

    // Select 2 (Moderadamente) -> clinical check appears, Siguiente disabled until Sí/No picked
    fireEvent.click(screen.getByRole('radio', { name: /Moderadamente/i }));
    expect(screen.getByTestId('itq-clinical-check-box')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Siguiente/i })).toBeDisabled();

    fireEvent.click(screen.getByRole('radio', { name: /^Sí$/i }));
    expect(screen.getByRole('button', { name: /Siguiente/i })).not.toBeDisabled();
  });

  it('triggers immediate Argentina CrisisBanner when PHQ-9 Item 9 > 0', async () => {
    const base = createEmptySession();
    base.config.enabledInstruments = ['phq9'];

    useSessionStore.setState({
      hydrated: true,
      hasSavedSession: true,
      session: base,
      view: 'runner',
      runnerPos: { instrumentIndex: 0, itemIndex: 8, showingBreakAfterBlock: null }, // Item 9
    });

    render(<App />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /Varios días/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('135');
    expect(alert).toHaveTextContent('0800-345-1435');
    expect(alert).toHaveTextContent('0800-999-0091');
  });

  it('WFIRS-S skips Work & School items when unchecked in SmartIntake and accepts N/A', async () => {
    const base = createEmptySession();
    base.config.enabledInstruments = ['wfirss'];
    base.intake.currentlyWorking = false;
    base.intake.currentlyStudying = false;

    useSessionStore.setState({
      hydrated: true,
      hasSavedSession: true,
      session: base,
      view: 'runner',
      runnerPos: { instrumentIndex: 0, itemIndex: 0, showingBreakAfterBlock: null },
    });

    render(<App />);

    // 69 - 11 (work) - 10 (school) = 48 items
    expect(screen.getByText(/Pregunta 1 de 48/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /No aplica/i }));
    expect(screen.getByRole('button', { name: /Siguiente/i })).not.toBeDisabled();
  });

  it('locks CompletionScreen summary and unlocks ProfessionalDashboard with Office PIN', async () => {
    const pinHash = await hashPin('4321');
    const base = createEmptySession();
    base.config.officePinHash = pinHash;
    base.completedAt = new Date().toISOString();
    base.answers.gad7 = {
      gad7_1: 2, gad7_2: 2, gad7_3: 2, gad7_4: 2, gad7_5: 2, gad7_6: 1, gad7_7: 1,
    };

    useSessionStore.setState({
      hydrated: true,
      hasSavedSession: true,
      session: base,
      view: 'completion',
    });

    render(<App />);

    // Orientative summary button must NOT be rendered when PIN is set
    expect(
      screen.queryByRole('button', { name: /Ver breve orientación general/i })
    ).not.toBeInTheDocument();

    const pinInput = screen.getByLabelText(/PIN de consultorio/i);
    fireEvent.change(pinInput, { target: { value: '0000' } });
    fireEvent.click(screen.getByRole('button', { name: /Desbloquear/i }));
    expect(await screen.findByText(/PIN incorrecto/i)).toBeInTheDocument();

    fireEvent.change(pinInput, { target: { value: '4321' } });
    fireEvent.click(screen.getByRole('button', { name: /Desbloquear/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Panel Clínico Profesional/i)
      ).toBeInTheDocument();
    });
  });
});
