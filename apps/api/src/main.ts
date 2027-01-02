import { createApp } from './create-app';
import { readApiConfig } from './config';

async function start() {
  let config: ReturnType<typeof readApiConfig>;
  try {
    config = readApiConfig(process.env);
  } catch {
    console.error('Invalid API configuration. Check HOST and PORT.');
    process.exitCode = 1;
    return;
  }
  const app = await createApp();
  try {
    await app.listen(config.port, config.host);
    console.info('Syncora API is accepting health requests.');
  } catch (error) {
    const occupied = error instanceof Error && 'code' in error && error.code === 'EADDRINUSE';
    console.error(occupied
      ? 'Syncora API could not bind (EADDRINUSE).'
      : 'Syncora API could not bind to the configured host and port.');
    await app.close();
    process.exitCode = 1;
  }
}

void start().catch(() => {
  console.error('Syncora API could not initialize.');
  process.exitCode = 1;
});
