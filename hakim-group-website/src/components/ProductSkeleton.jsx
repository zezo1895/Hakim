// src/components/ProductSkeleton.jsx
// Sleek animated Skeleton Cards grid used while catalog pages fetch data (T-31).
export default function ProductSkeleton({ count = 9, cols = "sm:grid-cols-2 lg:grid-cols-3" }) {
  return (
    <div className={`grid grid-cols-1 ${cols} gap-6`} aria-busy="true" aria-label="جاري تحميل المنتجات">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden shadow-sm animate-pulse flex flex-col"
        >
          <div className="aspect-[4/3] w-full bg-slate-200/80" />
          <div className="p-5 space-y-3 flex-1">
            <div className="flex gap-2">
              <div className="h-4 w-16 rounded-full bg-slate-200" />
              <div className="h-4 w-14 rounded-full bg-slate-100" />
            </div>
            <div className="h-4 w-4/5 rounded bg-slate-200" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
            <div className="pt-3 mt-auto border-t border-slate-100 flex justify-between">
              <div className="h-3.5 w-24 rounded bg-slate-200" />
              <div className="h-3.5 w-14 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
