import Image from "next/image";
import Link from "next/link";

export function StatBlock({ stats }) {
  return (
    <dl className="mt-8 grid divide-y divide-line rounded-2xl border border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((stat) => (
        <div key={stat.label} className="p-6">
          <dt className="text-[13px] font-medium text-muted">{stat.label}</dt>
          <dd className="mt-2 text-3xl font-bold tracking-tight tabular-nums font-stretch-expanded lg:text-4xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Thumbnail({ src }) {
  return (
    <span className="relative block size-12 shrink-0 overflow-hidden rounded-xl bg-surface">
      {src && <Image src={src} alt="" fill sizes="48px" className="object-cover" />}
    </span>
  );
}

export function SectionTitle({ children }) {
  return <h2 className="mt-12 text-xl font-bold lg:text-2xl">{children}</h2>;
}

export function EmptyState({ text, linkText, href }) {
  return (
    <div className="mt-4 rounded-2xl border border-line px-5 py-8">
      <p className="text-muted">{text}</p>
      {href && (
        <Link href={href} className="btn btn-ink btn-small mt-4">
          {linkText}
        </Link>
      )}
    </div>
  );
}

export function Pager({ page, totalPages, makeLink }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className="mt-6 grid grid-cols-3 items-center">
      <div>
        {page > 1 && (
          <Link href={makeLink(page - 1)} className="btn btn-outline btn-small">
            Previous
          </Link>
        )}
      </div>
      <p className="text-center text-sm text-muted">
        Page {page} of {totalPages}
      </p>
      <div className="text-right">
        {page < totalPages && (
          <Link href={makeLink(page + 1)} className="btn btn-outline btn-small">
            Next
          </Link>
        )}
      </div>
    </nav>
  );
}

export const listClass = "mt-4 divide-y divide-line rounded-2xl border border-line";
export const rowClass =
  "grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 md:px-5";
export const dangerLinkClass =
  "flex h-11 items-center px-3 text-sm font-semibold text-danger hover:underline hover:underline-offset-4";
