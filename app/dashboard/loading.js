export default function DashboardLoading() {
  return (
    <div className="light flex-1 bg-paper text-ink" role="status">
      <p className="sr-only">Loading</p>
      <div className="page pt-12 pb-16">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-surface motion-reduce:animate-none" />
        <div className="mt-8 h-28 animate-pulse rounded-2xl bg-surface motion-reduce:animate-none" />
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface motion-reduce:animate-none" />
      </div>
    </div>
  );
}
