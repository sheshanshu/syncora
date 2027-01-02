process.env.NODE_ENV = 'test';
const { startTestApi } = require('../dist/src/app.js');
const { seedFixtures } = require('../dist/src/fixtures.js');

async function main() {
  const harness = await startTestApi();
  try {
    await seedFixtures(harness.database);
  } catch (error) {
    await harness.app.close();
    throw error;
  }
  harness.app.enableShutdownHooks();
  console.log('Test-only API at ' + harness.url);
  console.log('Ephemeral synthetic fixture tokens for this process:', harness.tokens);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
