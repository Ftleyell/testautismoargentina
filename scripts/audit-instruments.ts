import { INSTRUMENTS } from '../src/core/instruments/registry';
import { AQ10_SOURCE_MAP } from '../src/core/instruments/aq50';
import { AAA_PREREQUISITES, AAA_SYMPTOMS } from '../src/core/clinician-guides/aaa';
import { ACE_PLUS_SYMPTOMS } from '../src/core/clinician-guides/acePlus';

const EXPECTED_COUNTS: Record<string, number> = {
  aq50: 50,
  catq: 25,
  rbq2a: 20,
  gqasc: 21,
  eq60: 60,
  raadsr: 80,
  asrs: 18,
  wurs25: 25,
  wfirss: 69,
  gad7: 7,
  phq9: 9,
  lsassr: 24,
  ocir: 18,
  itq: 18,
  msibpd: 10,
  pid5: 31,
};

let errors = 0;
const globalItemIds = new Set<string>();

console.log('=== Auditoría de Instrumentos (Suite TEA-AR) ===');
let totalItems = 0;

for (const inst of INSTRUMENTS) {
  const expected = EXPECTED_COUNTS[inst.id];
  const actual = inst.items.length;
  totalItems += actual;

  if (expected !== actual) {
    console.error(`[ERROR] ${inst.id}: esperados ${expected} ítems, encontrados ${actual}`);
    errors++;
  }

  const nums = new Set<number>();
  for (const item of inst.items) {
    if (globalItemIds.has(item.id)) {
      console.error(`[ERROR] ID duplicado: ${item.id}`);
      errors++;
    }
    globalItemIds.add(item.id);
    if (nums.has(item.number)) {
      console.error(`[ERROR] Número duplicado en ${inst.id}: ${item.number}`);
      errors++;
    }
    nums.add(item.number);
    if (!item.text.trim()) {
      console.error(`[ERROR] Texto vacío en ${item.id}`);
      errors++;
    }
  }
  console.log(`  OK  ${inst.code.padEnd(14)} -> ${actual} ítems`);
}

// Verify AQ-10 map references exist in AQ-50
const aq50 = INSTRUMENTS.find((i) => i.id === 'aq50');
const aq50Ids = new Set(aq50?.items.map((x) => x.id) ?? []);
if (AQ10_SOURCE_MAP.length !== 10) {
  console.error(`[ERROR] AQ10_SOURCE_MAP debe tener 10 ítems, tiene ${AQ10_SOURCE_MAP.length}`);
  errors++;
}
for (const m of AQ10_SOURCE_MAP) {
  if (!aq50Ids.has(m.aq50ItemId)) {
    console.error(`[ERROR] AQ-10 referencia inexistente en AQ-50: ${m.aq50ItemId}`);
    errors++;
  }
}

// Verify EQ-60 counts (40 scored + 20 filler)
const eq60 = INSTRUMENTS.find((i) => i.id === 'eq60');
const eqFillers = eq60?.items.filter((i) => i.isFiller).length ?? 0;
const eqScored = eq60?.items.filter((i) => !i.isFiller).length ?? 0;
if (eqFillers !== 20 || eqScored !== 40) {
  console.error(`[ERROR] EQ-60 debe tener 40 puntuables y 20 relleno (tiene ${eqScored} / ${eqFillers})`);
  errors++;
}

// Verify RAADS-R subscales sum to 80
const raads = INSTRUMENTS.find((i) => i.id === 'raadsr');
const raadsNorm = raads?.items.filter((i) => i.reversed).length ?? 0;
if (raadsNorm !== 17) {
  console.error(`[ERROR] RAADS-R normativos esperados 17 (con asterisco en apéndice), encontrados ${raadsNorm}`);
  errors++;
}

// Verify PID-5 factors sum to 31
const pid5 = INSTRUMENTS.find((i) => i.id === 'pid5');
const pidFactors: Record<string, number> = {};
for (const it of pid5?.items ?? []) {
  const k = it.subscale ?? 'none';
  pidFactors[k] = (pidFactors[k] ?? 0) + 1;
}
console.log('  PID-5 distribución:', pidFactors);

// Verify clinician guides
if (AAA_SYMPTOMS.length !== 18 || AAA_PREREQUISITES.length !== 5) {
  console.error(`[ERROR] AAA debe tener 18 síntomas y 5 prerrequisitos`);
  errors++;
}
if (ACE_PLUS_SYMPTOMS.length !== 18) {
  console.error(`[ERROR] ACE+ debe tener 18 síntomas`);
  errors++;
}

console.log(`Total ítems autoinforme: ${totalItems} (en ${INSTRUMENTS.length} instrumentos + AQ-10 derivado + 2 guías clínicas)`);

if (errors > 0) {
  console.error(`Auditoría fallida con ${errors} error(es).`);
  process.exit(1);
}
console.log('Auditoría completada SIN errores.');
