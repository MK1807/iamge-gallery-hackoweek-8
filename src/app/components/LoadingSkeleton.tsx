import { Skeleton } from './ui/skeleton';

export function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="space-y-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 animate-pulse">
          <Skeleton className="w-full aspect-[4/3] rounded-xl bg-white/10" />
          <Skeleton className="h-5 w-3/4 bg-white/10" />
          <Skeleton className="h-4 w-1/2 bg-white/10" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-lg bg-white/10" />
            <Skeleton className="h-6 w-16 rounded-lg bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}