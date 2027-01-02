import { isIP } from 'node:net';

export function readApiConfig(env: NodeJS.ProcessEnv) {
  const host = env.HOST ?? '127.0.0.1';
  const portText = env.PORT ?? '3001';
  const port = Number(portText);

  if (host !== 'localhost' && !isIP(host)) {
    throw new Error('HOST must be localhost or an IP address.');
  }
  if (!/^\d+$/.test(portText) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a whole number between 1 and 65535.');
  }
  return { host, port };
}
