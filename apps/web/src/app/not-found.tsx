import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-width missing-page">
      <p className="eyebrow">Syncora</p>
      <h1>Page not found</h1>
      <Link href="/" className="mt-6 inline-block rounded-sm font-medium text-cyan-200 underline underline-offset-4">
        Return to the preview
      </Link>
    </main>
  );
}
