interface LoadingGridProps {
  count?: number;
  columns?: "service" | "stylist" | "gallery";
  label: string;
}

export function LoadingGrid({ count = 6, columns = "service", label }: LoadingGridProps) {
  const columnClass =
    columns === "gallery"
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
      : columns === "stylist"
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div role="status" aria-label={label} className={`grid ${columnClass} gap-4 sm:gap-6`}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`skeleton-shimmer overflow-hidden rounded-lg border border-[#ded5c8] ${
            columns === "gallery" ? "aspect-square" : columns === "stylist" ? "h-[360px]" : "h-[300px]"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
