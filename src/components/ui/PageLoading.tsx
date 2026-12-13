import { LoaderCircle } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";

export default function PageLoading({ label }: { label: string }) {
  return (
    <PublicPageChrome>
      <main
        className="min-h-[70vh] px-4 pb-28 pt-28 sm:pt-32"
        aria-busy="true"
        role="status"
        aria-label={label}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center gap-3 text-sm font-medium text-[#645b50]">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#b41429]" aria-hidden="true" />
            {label}
          </div>
          <div className="mt-8 max-w-xl space-y-3" aria-hidden="true">
            <div className="skeleton-shimmer h-8 w-2/3 rounded-lg" />
            <div className="skeleton-shimmer h-4 w-full max-w-md rounded" />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <div key={item} className="rounded-lg border border-[#ded5c8] bg-[#fffdf8] p-5">
                <div className="skeleton-shimmer h-4 w-1/2 rounded" />
                <div className="skeleton-shimmer mt-4 h-20 rounded-lg" />
                <div className="skeleton-shimmer mt-4 h-4 w-3/4 rounded" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </PublicPageChrome>
  );
}
