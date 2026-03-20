import { AppShell } from "@/components/AppShell";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AppShell title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Skeleton className="min-h-[340px] rounded-xl" />
        <Skeleton className="min-h-[340px] rounded-xl" />
      </div>
      <Skeleton className="mt-6 min-h-[300px] rounded-xl" />
    </AppShell>
  );
}
