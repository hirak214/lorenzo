export default function Home() {
  return (
    <main className="min-h-screen bg-surface-primary p-space-8">
      <h1 className="font-display text-h1 text-text-primary mb-space-4">
        Lorenzo Marketplace
      </h1>
      <p className="font-body text-body text-text-secondary">
        325 W Adams Blvd, Los Angeles
      </p>
      <div className="mt-space-6 flex gap-space-3">
        <button className="bg-accent-cardinal text-text-inverse px-space-5 py-space-3 text-caption uppercase tracking-[1.5px] hover:bg-accent-cardinal-hover transition-colors">
          Primary Button
        </button>
        <button className="border border-border-default text-text-secondary px-space-5 py-space-3 text-caption uppercase tracking-[1.5px] hover:border-border-strong transition-colors">
          Secondary Button
        </button>
      </div>
    </main>
  );
}
