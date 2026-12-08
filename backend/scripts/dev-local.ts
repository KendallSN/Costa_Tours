/**
 * Zero-config local runner.
 *
 * Starts an in-memory MongoDB, runs the idempotent seed against it, and then
 * boots the Nest API (compiled by tsc, which emits the decorator metadata the
 * app needs) pointing at that database. No Atlas account or `.env` required.
 *
 * For a persistent database, set MONGODB_URI and run `npm run start:dev`.
 */
import { spawn, spawnSync } from 'node:child_process';
import { MongoMemoryServer } from 'mongodb-memory-server';

async function main(): Promise<void> {
  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'puravida' },
    binary: { version: '7.0.14' },
  });
  const uri = mongod.getUri('puravida');
  const env = { ...process.env, MONGODB_URI: uri, DEMO_MODE: 'true' };

  console.log(`\n[dev-local] MongoDB en memoria: ${uri}`);

  const seed = spawnSync('npm run seed', { env, stdio: 'inherit', shell: true });
  if (seed.status !== 0) {
    console.warn('[dev-local] El seed falló; la API arrancará con la base vacía.');
  }

  const api = spawn('npm run start:dev', { env, stdio: 'inherit', shell: true });

  let stopping = false;
  const shutdown = async (code = 0): Promise<void> => {
    if (stopping) {
      return;
    }
    stopping = true;
    api.kill();
    await mongod.stop();
    process.exit(code);
  };

  process.on('SIGINT', () => void shutdown(0));
  process.on('SIGTERM', () => void shutdown(0));
  api.on('exit', (code) => void shutdown(code ?? 0));
}

main().catch((error) => {
  console.error('[dev-local] Error al arrancar:', error);
  process.exitCode = 1;
});
