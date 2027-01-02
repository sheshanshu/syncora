import type { ReactNode } from 'react';

export function PreviewShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-frame">
      <header className="topbar page-width">
        <span className="wordmark">Syncora<span aria-hidden="true">.</span></span>
        <span className="preview-label"><span aria-hidden="true" /> Foundation Preview</span>
      </header>
      <main id="main" className="page-width preview-grid">
        <div className="intro">
          <p className="eyebrow">Institutional management</p>
          <h1>Syncora</h1>
          <p className="description">An organizational management platform for schools, colleges, and universities.</p>
          <p className="intro-note">This local preview shows the web foundation and its connection to the API.</p>
        </div>
        {children}
      </main>
      <footer className="page-width site-footer">
        <span>Syncora</span><span>Local foundation preview</span>
      </footer>
    </div>
  );
}
