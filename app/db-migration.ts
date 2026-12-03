import { ensureSchemaReady } from 'app/db';

export async function runMigrations() {
  await ensureSchemaReady();
}
