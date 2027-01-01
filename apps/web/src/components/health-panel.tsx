import type { ReactNode } from 'react';

type State = 'ready' | 'unavailable' | 'checking';

function StatusRow({ title, detail, state, testId, children }: {
  title: string;
  detail: string;
  state: State;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className="status-row">
      <dt className="status-label">{title}<span>{detail}</span></dt>
      <dd className="status-value" data-state={state} data-testid={testId}>
        <span className="status-dot" aria-hidden="true" />{children}
      </dd>
    </div>
  );
}

export function HealthPanel({ api }: { api: State }) {
  const apiLabel = api === 'ready' ? 'API reachable' : api === 'unavailable' ? 'API unavailable' : 'Checking API';
  return (
    <section className="health-panel" aria-labelledby="health-heading" aria-busy={api === 'checking'}>
      <div className="panel-intro">
        <span className="panel-icon" aria-hidden="true">↗</span>
        <div>
          <h2 id="health-heading">Technical health</h2>
          <p>Public application availability</p>
        </div>
      </div>
      <dl className="status-list" aria-live="polite">
        <StatusRow title="Web application" detail="Next.js frontend" state="ready">Available</StatusRow>
        <StatusRow testId={api === 'checking' ? undefined : 'backend-status'} title="Backend connection" detail="NestJS readiness check" state={api}>{apiLabel}</StatusRow>
      </dl>
      <p className="panel-note">Refresh the page to check the connection again.</p>
    </section>
  );
}
