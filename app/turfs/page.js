import Link from "next/link";
import TurfCard from "@/components/turf/TurfCard";
import { areas, sizes } from "@/lib/constants";
import { getOrThrow } from "@/lib/serverApi";
import { currentDhakaHour } from "@/lib/slots";

export const metadata = { title: "Find a turf | TurfTime" };

export default async function TurfsPage({ searchParams }) {
  const params = await searchParams;
  const q = params.q || "";
  const area = params.area || "";
  const size = params.size || "";
  const sort = params.sort || "";
  const askedPage = Number.parseInt(params.page, 10) || 1;

  const query = new URLSearchParams({ q, area, size, sort, page: askedPage });
  const { turfs, total, page, totalPages } = await getOrThrow(`/turfs?${query}`);
  const currentHour = currentDhakaHour();

  function linkWith(changes) {
    const next = { q, area, size, sort, page: 1, ...changes };
    const query = new URLSearchParams();
    for (const key in next) {
      if (next[key] !== "" && next[key] !== 1) {
        query.set(key, next[key]);
      }
    }
    const text = query.toString();
    return text ? `/turfs?${text}` : "/turfs";
  }

  function chipClass(isActive) {
    const base =
      "flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap";
    return isActive
      ? `${base} bg-accent text-night`
      : `${base} bg-night-2 hover:bg-night-line`;
  }

  return (
    <div className="page pt-12 pb-16 md:pb-24">
      <h1 className="heading-1">Find a turf</h1>
      <p className="mt-2 text-sm text-fog">
        {total} {total === 1 ? "turf" : "turfs"}
      </p>

      <form className="mt-8 grid gap-3 md:grid-cols-[minmax(0,360px)_220px_max-content] md:items-end">
        <input type="hidden" name="area" value={area} />
        <input type="hidden" name="size" value={size} />

        <label>
          <span className="label">Search by name</span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Greenline Arena"
            className="field"
          />
        </label>

        <label>
          <span className="label">Sort by</span>
          <select name="sort" defaultValue={sort} className="field">
            <option value="">Newest first</option>
            <option value="price-low">Price, low to high</option>
            <option value="price-high">Price, high to low</option>
          </select>
        </label>

        <button type="submit" className="btn btn-secondary">
          Search
        </button>
      </form>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={linkWith({ area: "" })} className={chipClass(area === "")}>
          All areas
        </Link>
        {areas.map((item) => (
          <Link
            key={item}
            href={linkWith({ area: item })}
            className={chipClass(area === item)}
          >
            {item}
          </Link>
        ))}
      </div>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Link href={linkWith({ size: "" })} className={chipClass(size === "")}>
          Any size
        </Link>
        {sizes.map((item) => (
          <Link
            key={item}
            href={linkWith({ size: item })}
            className={chipClass(size === item)}
          >
            {item}
          </Link>
        ))}
      </div>

      {turfs.length === 0 ? (
        <div className="mt-12">
          <h2 className="heading-2">No turfs match that</h2>
          <p className="mt-3 text-fog">Try another name, area or size.</p>
          <Link href="/turfs" className="btn btn-secondary mt-6">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-4 gap-y-10 sm:grid-cols-2 md:gap-x-6 lg:grid-cols-3">
          {turfs.map((turf) => (
            <TurfCard key={turf.id} turf={turf} currentHour={currentHour} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Pages"
          className="mt-12 grid grid-cols-3 items-center border-t border-night-line pt-6"
        >
          <div>
            {page > 1 && (
              <Link href={linkWith({ page: page - 1 })} className="btn btn-secondary btn-small">
                Previous
              </Link>
            )}
          </div>

          <p className="text-center text-sm text-fog">
            Page {page} of {totalPages}
          </p>

          <div className="text-right">
            {page < totalPages && (
              <Link href={linkWith({ page: page + 1 })} className="btn btn-secondary btn-small">
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
