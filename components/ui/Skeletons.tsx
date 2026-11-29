/** Placeholders animados mientras cargan los listados. */
export default function CardSkeletons({ count = 8 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton h-72" />
      ))}
    </div>
  );
}
