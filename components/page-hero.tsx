export default function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-forest/10 bg-paper">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        {eyebrow && (
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl text-4xl leading-tight sm:text-5xl">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
