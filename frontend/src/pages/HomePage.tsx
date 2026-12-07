/** Fallback route: says what this app is and points at the one real screen. */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-16 sm:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Undervalued House Finder
      </h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        Compares Melbourne listings with a price estimate and flags the ones
        asking well under it.
      </p>

      <dl className="mt-10 grid max-w-xl grid-cols-[auto_1fr] border-t border-line text-base">
        <dt className="border-b border-line py-3 pr-8 font-medium text-brand">
          +20% or more
        </dt>
        <dd className="border-b border-line py-3">Significantly undervalued</dd>
        <dt className="border-b border-line py-3 pr-8 font-medium text-brand">
          +10% to +20%
        </dt>
        <dd className="border-b border-line py-3">Undervalued</dd>
        <dt className="border-b border-line py-3 pr-8 font-medium">
          −10% to +10%
        </dt>
        <dd className="border-b border-line py-3">Fair value</dd>
        <dt className="border-b border-line py-3 pr-8 font-medium text-over">
          Below −10%
        </dt>
        <dd className="border-b border-line py-3">Overpriced</dd>
      </dl>
      <p className="mt-3 max-w-prose text-sm text-muted">
        Gap to estimate = (estimate − listed price) ÷ estimate × 100.
      </p>

      <p className="mt-10">
        <a
          href="/debug"
          className="inline-flex min-h-[2.75rem] items-center rounded-md bg-brand px-5 text-lg font-medium text-white transition-colors hover:bg-brand-hover active:bg-brand-pressed"
        >
          Open Debug Dashboard
        </a>
      </p>
    </main>
  );
}
