import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

test.describe('Suite TEA-AR End-to-End Flow', () => {
  test('Welcome -> Intake -> PHQ-9 Alert + ITQ Check -> JSON Export -> Professional Mode + AAA/ACE+ -> PDF Export', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');

    // Configure short preset in Office Config so E2E walks through every real screen fast:
    // enable GAD-7, PHQ-9, ITQ, AQ-50? Let's keep Cribado Breve + ITQ (so we test Block 1, Block 3 PHQ-9 #9, Block 4 ITQ clinical check)
    await page.getByRole('button', { name: /Configuración de Consultorio/i }).click();
    await page.getByRole('button', { name: /Cribado Breve/i }).click();
    // Also toggle ITQ on so we test ITQ conditional clinical check and block break
    await page.getByLabel('ITQ (2025)').check();
    // Uncheck AQ-50, CAT-Q, ASRS? Keep GAD-7, PHQ-9, ITQ only by unchecking AQ-50, CAT-Q, ASRS for concise E2E
    await page.getByLabel('AQ-50').uncheck();
    await page.getByLabel('CAT-Q').uncheck();
    await page.getByLabel('ASRS-v1.1').uncheck();

    await page.getByRole('button', { name: /Comenzar evaluación/i }).click();

    // Intake
    await page.getByPlaceholder(/M\. G\./i).fill('Paciente E2E');
    await page.getByPlaceholder(/Ej\. 28/i).fill('31');
    await page.getByRole('checkbox', { name: /netamente orientativa/i }).check();
    await page.getByRole('button', { name: /Iniciar Bloque 1/i }).click();

    // GAD-7 (7 items)
    for (let i = 0; i < 7; i++) {
      await page.getByRole('radio', { name: /Varios días/i }).click();
      await page.getByRole('button', { name: /Siguiente/i }).click();
    }

    // PHQ-9 (9 items, mark Item 9 as "Varios días" -> triggers Argentina CrisisBanner)
    for (let i = 0; i < 9; i++) {
      await page.getByRole('radio', { name: /Varios días/i }).click();
      if (i === 8) {
        await expect(page.getByRole('alert')).toContainText('0800-345-1435');
      }
      await page.getByRole('button', { name: /Siguiente/i }).click();
    }

    // PHQ-9 Q10 functional follow-up
    await page.getByRole('radio', { name: /Algo difícil/i }).click();
    await page.getByRole('button', { name: /Siguiente/i }).click();

    // Gentle block break between Block 3 (animo) and Block 4 (trauma)
    await expect(page.getByText(/Bloque 3/i)).toBeVisible();
    await page.getByRole('button', { name: /Continuar/i }).click();

    // ITQ Trauma Gate -> Yes
    await page
      .getByRole('button', { name: /Sí, viví una experiencia perturbadora/i })
      .click();

    // ITQ 18 items: answer Moderadamente (2) + Sí on P1..P6 and C1..C6, and 2 on P7..P9, C7..C9
    for (let i = 0; i < 18; i++) {
      await page.getByRole('radio', { name: /Moderadamente/i }).click();
      const checkBox = page.getByTestId('itq-clinical-check-box');
      if (await checkBox.isVisible()) {
        await checkBox.getByRole('radio', { name: /^Sí$/i }).click();
      }
      await page.getByRole('button', { name: /Siguiente/i }).click();

      // After P9 or C9, conditional impairment check screen appears because score >= 2
      if (i === 8 || i === 17) {
        await expect(
          page.getByText(/Verificación clínica de impacto funcional/i)
        ).toBeVisible();
        await page.getByRole('button', { name: /^Sí$/i }).click();
        await page.getByRole('button', { name: /Siguiente|Finalizar/i }).click();
      }
    }

    // Completion screen
    await expect(page.getByText(/Evaluación finalizada/i)).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('135');

    // Download .autisimo.json
    const [jsonDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-session-json').click(),
    ]);
    const jsonPath = path.join(testInfo.outputDir, jsonDownload.suggestedFilename());
    await jsonDownload.saveAs(jsonPath);
    const savedRaw = await fs.readFile(jsonPath, 'utf-8');
    expect(savedRaw).toContain('"schemaVersion": 1');

    // Enter Professional Mode
    await page.getByRole('button', { name: /Abrir Modo Profesional/i }).click();
    await page.getByRole('button', { name: /Sí, abrir Modo Profesional/i }).click();

    await expect(page.getByText(/Panel Clínico Profesional/i)).toBeVisible();
    await expect(page.getByText('Alerta Crítica', { exact: true })).toBeVisible();

    // Check AAA & ACE+ tabs
    await page.getByRole('tab', { name: /Guía AAA/i }).click();
    await expect(page.getByText(/Adult Asperger Assessment/i)).toBeVisible();

    await page.getByRole('tab', { name: /Entrevista ACE\+/i }).click();
    await expect(page.getByText(/Entrevista Diagnóstica de TDAH/i)).toBeVisible();

    // Generate & download Clinical A4 PDF
    const [pdfDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-clinical-pdf').click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toMatch(/\.pdf$/);

    expect(errors).toEqual([]);
  });
});
