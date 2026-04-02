export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 pt-8 sm:px-6">
      <div className="h-10 w-56 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-6 grid gap-4 sm:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-3 space-y-2">
              <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="mt-2 h-10 w-full rounded-xl bg-zinc-100 dark:bg-zinc-900" />
              <div className="mt-3 h-10 w-full rounded-xl bg-zinc-900 dark:bg-white" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

