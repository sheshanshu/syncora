import { Database } from '../src/database.js';
import { resetFixtures, seedFixtures } from '../src/fixtures.js';

async function main() {
  const action = process.argv[2];
  if (action !== 'seed' && action !== 'reset') throw new Error('Specify seed or reset');
  const db = new Database();
  try {
    if (action === 'seed') await seedFixtures(db);
    else await resetFixtures(db);
    console.log(action === 'seed' ? 'Synthetic fixtures loaded.' : 'Synthetic fixture tables emptied.');
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Fixture command failed');
  process.exitCode = 1;
});
