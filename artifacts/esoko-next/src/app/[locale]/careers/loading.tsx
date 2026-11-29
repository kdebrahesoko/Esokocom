export default function CareersLoading() {
  return <main className="cs-main" aria-busy="true">
    <h1>Loading vacancies</h1>
    <p role="status">Please wait while we load Esoko’s current opportunities.</p>
    <div className="cs-grid" aria-hidden="true">
      {[0, 1, 2].map(index => <div key={index} className="cs-card animate-pulse motion-reduce:animate-none">
        <div className="h-6 w-3/4 rounded bg-[var(--cs-line)]" />
        <div className="mt-4 h-4 w-1/2 rounded bg-[var(--cs-line)]" />
      </div>)}
    </div>
  </main>;
}
