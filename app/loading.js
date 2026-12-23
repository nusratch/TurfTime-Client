export default function Loading() {
  return (
    <div className="page py-16" role="status">
      <p className="sr-only">Loading</p>
      <div className="h-10 w-64 max-w-full animate-pulse rounded-xl bg-night-2 motion-reduce:animate-none" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-night-2 motion-reduce:animate-none" />
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-night-2 motion-reduce:animate-none" />
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-night-2 motion-reduce:animate-none" />
      </div>
    </div>
  );
}
