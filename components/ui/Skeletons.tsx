/** Placeholders animados mientras cargan los listados. */
export default function CardSkeletons({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton h-72" />
      ))}
    </div>
  );
}
