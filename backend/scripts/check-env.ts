/**
 * `npm run check:env`
 *
 * Validates the backend environment and explains every problem in plain
 * language: what is missing, why it matters and where to obtain it. Exit code
 * is 1 when a REQUIRED variable is missing, so CI and the operator can react.
 */
import { config as loadDotenv } from 'dotenv';
import { ENV_CATALOG, envSchema, type EnvCatalogEntry } from '../src/config/env.schema';

const DOCS_PATH = 'docs/CONFIGURACION_EXTERNA.md';

loadDotenv({ quiet: true });

const result = envSchema.safeParse(process.env);
const provided = new Set(
  Object.keys(process.env).filter((key) => (process.env[key] ?? '').trim() !== ''),
);
const nodeEnv = (process.env.NODE_ENV ?? 'development').trim();

const RESET = '\u001b[0m';
const RED = '\u001b[31m';
const GREEN = '\u001b[32m';
const YELLOW = '\u001b[33m';
const CYAN = '\u001b[36m';
const DIM = '\u001b[2m';

const color = (code: string, text: string): string => `${code}${text}${RESET}`;
const line = (): void => console.log('');
const heading = (text: string): void => console.log(color(CYAN, `\n${text}`));

function describe(entry: EnvCatalogEntry): void {
  console.log(`   ${color(YELLOW, entry.name)} — ${entry.purpose}`);
  console.log(`     ${DIM}Se obtiene en:${RESET} ${entry.source}`);
}

function main(): void {
  console.log(color(CYAN, 'Pura Vida Tours (DEMO) — verificación de entorno del backend'));
  console.log(color(DIM, `Archivo leído: backend/.env (NODE_ENV=${nodeEnv})`));

  const missingRequired = ENV_CATALOG.filter(
    (entry) => entry.requirement === 'required' && !provided.has(entry.name as string),
  );

  const missingProduction = ENV_CATALOG.filter(
    (entry) =>
      entry.requirement === 'production' &&
      !provided.has(entry.name as string) &&
      nodeEnv === 'production',
  );

  if (!result.success) {
    heading('Valores inválidos');
    for (const issue of result.error.issues) {
      const name = issue.path.join('.') || 'entorno';
      console.log(`   ${color(RED, name)}: ${issue.message}`);
    }
  }

  if (missingRequired.length > 0) {
    heading(`Faltan ${missingRequired.length} variable(s) obligatoria(s)`);
    missingRequired.forEach(describe);
  } else {
    console.log(color(GREEN, '\n✔ Todas las variables obligatorias están presentes.'));
  }

  if (missingProduction.length > 0) {
    heading(`Faltan ${missingProduction.length} variable(s) obligatorias SOLO en producción`);
    missingProduction.forEach(describe);
  }

  const optionalUnset = ENV_CATALOG.filter(
    (entry) => entry.requirement === 'optional' && !provided.has(entry.name as string),
  );
  if (optionalUnset.length > 0) {
    heading(`Usando valores por defecto (${optionalUnset.length})`);
    for (const entry of optionalUnset) {
      console.log(`   ${color(DIM, String(entry.name))} — ${entry.purpose}`);
    }
  }

  console.log(color(DIM, `\nGuía completa: ${DOCS_PATH}`));
  console.log(color(DIM, 'Genera secretos con: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64url\'))"'));

  const failed =
    !result.success || missingRequired.length > 0 || missingProduction.length > 0;

  line();
  if (failed) {
    console.log(color(RED, '✖ Entorno incompleto. La app arrancará en modo degradado; corrige lo indicado arriba.'));
    process.exitCode = 1;
    return;
  }
  console.log(color(GREEN, '✔ Entorno válido.'));
}

main();
