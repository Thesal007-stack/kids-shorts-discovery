import { AppDataSource } from './data-source';

async function main(): Promise<void> {
  await AppDataSource.initialize();
  const applied = await AppDataSource.runMigrations();
  console.log(
    applied.length === 0
      ? 'No pending migrations.'
      : `Applied ${applied.length} migration(s): ${applied.map((m) => m.name).join(', ')}`,
  );
  await AppDataSource.destroy();
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
