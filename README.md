# Suite Orientativa de Pre-Diagnóstico (TEA y Comorbilidades — Argentina)

Aplicación web progresiva (**PWA 100% local-first**) gratuita, diseñada para facilitar el tamizaje orientativo de Trastorno del Espectro Autista (TEA) y patologías adyacentes en **español de Argentina formal**.

> **Importante — Alcance ético y clínico**: Esta herramienta **no emite diagnósticos médicos ni psicológicos**. Sus resultados técnicos, cruces diferenciales y guías clínicas están pensados exclusivamente como insumo orientativo para un/a **psicólogo/a matriculado/a**, quien realizará la devolución al consultante en persona.

## Características principales

- **16 cuestionarios de autoinforme deduplicados + `AQ-10` derivado automáticamente** (485 ítems organizados en 4 bloques continuos):
  - **Bloque 1 (TEA y Camuflaje)**: `AQ-50` (versión argentina + `AQ-10` derivado), `CAT-Q`, `RBQ-2A`, `GQ-ASC` (opt-in fenotipo femenino), `EQ-60`, `RAADS-R` (80 ítems).
  - **Bloque 2 (TDAH y Funcionamiento)**: `ASRS-v1.1`, `WURS-25`, `WFIRS-S` (con omisión condicional de Trabajo/Estudio y opción `N/A`).
  - **Bloque 3 (Ánimo, Ansiedad y TOC)**: `GAD-7`, `PHQ-9` (con ítem 10 funcional y **protocolo de seguridad Argentina inmediato** en ítem 9), `LSAS-SR` (matriz dual Miedo/Evitación), `OCI-R` (total 18, TOC-15 y Acumulación).
  - **Bloque 4 (Trauma y Personalidad)**: `ITQ (2025)` (filtro previo + controles clínicos condicionales Shevlin et al. 2025), `MSI-BPD`, `PID-5` (versión argentina de 31 ítems).
- **2 guías clínicas presenciales exclusivas del Modo Profesional**:
  - `AAA` (*Adult Asperger Assessment*) vinculada automáticamente a `AQ-50` y `EQ-60`.
  - `ACE+ v.2` con cálculo automático de criterios de infancia/adultez y presentación DSM-5 / CIE-11.
- **Privacidad por diseño (Ley 25.326)**:
  - Sin backend ni servidores externos de salud mental; auto-guardado en `IndexedDB` / `localStorage`.
  - Intercambio sencillo mediante archivo `.autisimo.json` validado con `Zod`.
  - PIN opcional de consultorio (hash SHA-256 local) para ocultar los resultados al finalizar la toma presencial.
- **Accesibilidad neurodivergente**: tema cálido/oscuro, texto grande, reducción de animaciones, pausas suaves entre bloques, navegación por teclado (`1–7`, `Enter`, `←`).
- **Informe Clínico A4 en PDF** generado íntegramente en el navegador (`@react-pdf/renderer`, carga diferida).

## Scripts disponibles

```bash
npm install
npm run dev                # Desarrollo local
npm run typecheck          # Verificación estricta TypeScript
npm run audit:instruments  # Verifica conteo, IDs y claves de los 16+2 instrumentos
npm run test               # Tests unitarios y de UI (Vitest + Testing Library)
npm run build              # Compilación estática + PWA
npm run test:e2e           # Tests end-to-end (Playwright Chromium)
```

## Despliegue automático en GitHub Pages

El repositorio incluye [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):

1. Subir la carpeta `suite/` como raíz de un repositorio en GitHub.
2. En **Settings → Pages**, seleccionar **Build and deployment → Source: GitHub Actions**.
3. Cada `push` a la rama `main` ejecuta automáticamente `typecheck`, `audit:instruments`, `test`, compila `dist/` con `VITE_BASE_PATH="/<repo>/"` y publica en `https://<usuario>.github.io/<repo>/`.
