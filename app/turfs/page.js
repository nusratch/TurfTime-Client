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

  return (
    <div className="page pt-12 pb-16 md:pb-24">
      <h1 className="heading-1">Find a turf</h1>
      <p className="mt-2 text-sm text-fog">
        {total} {total === 1 ? "turf" : "turfs"}
      </p>

      <form
        key={`${q}|${area}|${size}|${sort}`}
        className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_170px_150px_200px_max-content] lg:items-end"
      >
        <label>
          <span className="label">Search by name or place</span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Greenline Arena or Mirpur"
            className="field"
          />
        </label>

        <label>
          <span className="label">Area</span>
          <select name="area" defaultValue={area} className="field">
            <option value="">All areas</option>
            {areas.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Size</span>
          <select name="size" defaultValue={size} className="field">
            <option value="">Any size</option>
            {sizes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Sort by</span>
          <select name="sort" defaultValue={sort} className="field">
            <option value="">Newest first</option>
            <option value="price-low">Price, low to high</option>
            <option value="price-high">Price, high to low</option>
          </select>
        </label>

        <button type="submit" className="btn btn-primary sm:col-span-2 lg:col-span-1">
          Search
        </button>
      </form>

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
