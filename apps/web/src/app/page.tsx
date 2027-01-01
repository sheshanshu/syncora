import { Suspense } from 'react';
import { HealthPanel } from '../components/health-panel';
import { PreviewShell } from '../components/preview-shell';
import { apiReadinessUrl } from '../config/api';
import { isApiReachable } from '../lib/api-health';

export const dynamic = 'force-dynamic';

async function LiveHealthPanel() {
  let reachable = false;
  try {
    reachable = await isApiReachable(apiReadinessUrl(process.env.SYNCORA_API_BASE_URL));
  } catch {
    // Keep invalid local configuration out of the public response.
  }
  return <HealthPanel api={reachable ? 'ready' : 'unavailable'} />;
}

export default function Home() {
  return (
    <PreviewShell>
      <Suspense fallback={<HealthPanel api="checking" />}>
        <LiveHealthPanel />
      </Suspense>
    </PreviewShell>
  );
}
