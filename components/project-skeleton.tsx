export default function ProjectSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Učitavanje projekata">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="animate-pulse overflow-hidden rounded-2xl bg-paper ring-1 ring-forest/10">
          <div className="aspect-[4/3] bg-gold-soft/50" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-1/3 rounded bg-forest/10" />
            <div className="h-6 w-2/3 rounded bg-forest/10" />
          </div>
        </li>
      ))}
    </ul>
  );
}
