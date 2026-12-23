import Image from "next/image";
import Link from "next/link";
import { areaPhotos, areas } from "@/lib/constants";
import { formatHour, formatTaka } from "@/lib/format";
import { getOrThrow } from "@/lib/serverApi";
import { currentDhakaHour, getFreeEveningHours } from "@/lib/slots";

const areaTileShapes = [
  "col-span-2 row-span-2",
  "",
  "",
  "col-span-2",
  "col-span-2",
  "col-span-2",
];

export default async function HomePage() {
  const [list, areaData] = await Promise.all([getOrThrow("/turfs"), getOrThrow("/turfs/areas")]);
  const newestTurfs = list.turfs.slice(0, 4);
  const currentHour = currentDhakaHour();

  return (
    <>
      <section className="relative h-[560px] md:h-[min(78dvh,720px)] md:min-h-[520px]">
        <Image
          src="/turfs/turf-03.jpg"
          alt="A rooftop five-a-side turf under floodlights at dusk"
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div className="scrim" />

        <div className="absolute inset-x-0 bottom-0">
          <div className="page pb-12 md:pb-16">
            <h1 className="heading-display text-balance">Book a turf for tonight</h1>
            <p className="mt-4 text-lg text-balance">
              Pick an hour, pay online, and the owner confirms. That hour is
              yours.
            </p>
            <Link href="/turfs" className="btn btn-primary mt-6">
              Find a turf
            </Link>
          </div>
        </div>
      </section>

      <section className="page py-16 md:py-24 lg:py-32">
        <div className="flex items-end justify-between gap-4">
          <h2 className="heading-2">Free tonight</h2>
          <Link
            href="/turfs"
            className="flex h-11 items-center text-[15px] font-medium whitespace-nowrap hover:underline hover:underline-offset-4"
          >
            All turfs
          </Link>
        </div>

        {newestTurfs.length === 0 && (
          <p className="mt-6 text-fog">No turfs are listed yet. Check back soon.</p>
        )}

        <ul className="-mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 md:mt-8 lg:grid-cols-4">
          {newestTurfs.map((turf) => {
            const freeHours = getFreeEveningHours(turf, currentHour);
            const shownHours = freeHours.slice(0, 3);
            const hiddenCount = freeHours.length - shownHours.length;

            return (
              <li key={turf.id} className="group w-[78%] shrink-0 snap-start sm:w-auto">
                <Link
                  href={`/turfs/${turf.id}`}
                  className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-night-2"
                >
                  <Image
                    src={turf.photos[0]}
                    alt={`${turf.name}, a ${turf.size} turf in ${turf.area}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 78vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <span className="absolute bottom-3 left-3 flex h-8 items-center rounded-full bg-chalk px-3 text-sm font-semibold text-night tabular-nums">
                    {formatTaka(turf.pricePerHour)} / hr
                  </span>
                </Link>

                <h3 className="heading-3 mt-4 line-clamp-1">
                  <Link
                    href={`/turfs/${turf.id}`}
                    className="hover:underline hover:underline-offset-4"
                  >
                    {turf.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-fog">
                  {turf.area}, {turf.size}
                </p>

                <div className="mt-4 flex items-center gap-2">
                  {freeHours.length === 0 && (
                    <p className="flex h-11 items-center text-sm text-fog">Full tonight</p>
                  )}
                  {shownHours.map((hour) => (
                    <Link
                      key={hour}
                      href={`/turfs/${turf.id}?hour=${hour}`}
                      className="flex h-11 items-center rounded-full bg-night-2 px-3.5 text-sm font-medium whitespace-nowrap tabular-nums hover:bg-accent hover:text-night"
                    >
                      {formatHour(hour)}
                    </Link>
                  ))}
                  {hiddenCount > 0 && (
                    <span className="text-sm whitespace-nowrap text-fog">+{hiddenCount}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="page pb-16 md:pb-24 lg:pb-32">
        <h2 className="heading-2">Play near you</h2>

        <div className="mt-6 grid auto-rows-[150px] grid-cols-2 gap-4 md:mt-8 md:auto-rows-[220px] md:gap-6 lg:grid-cols-4">
          {areas.map((area, index) => {
            const turfCount = areaData.counts[area];

            return (
              <Link
                key={area}
                href={`/turfs?area=${area}`}
                className={`group relative overflow-hidden rounded-2xl bg-night-2 ${areaTileShapes[index]}`}
              >
                <Image
                  src={areaPhotos[area]}
                  alt={`A football turf in ${area}`}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
                />
                <div className="scrim-soft" />
                <div className="absolute bottom-4 left-4">
                  <h3 className="heading-3">{area}</h3>
                  <p className="text-sm">
                    {turfCount} {turfCount === 1 ? "turf" : "turfs"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="page pb-16 md:pb-24 lg:pb-32">
        <div className="grid overflow-hidden rounded-3xl bg-night-2 md:grid-cols-2">
          <div className="flex flex-col justify-center p-6 md:p-12 lg:p-16">
            <h2 className="heading-2">Own a turf?</h2>
            <p className="mt-4 max-w-sm text-lg text-fog">
              List it, set your price per hour, and approve bookings from your
              phone.
            </p>
            <Link href="/register?role=owner" className="btn btn-primary mt-8 self-start">
              List your turf
            </Link>
          </div>

          <div className="relative order-first aspect-[4/3] md:order-none md:aspect-auto md:min-h-[420px]">
            <Image
              src="/turfs/turf-15.jpg"
              alt="A football on a turf at night with the floodlit pitch behind it"
              fill
              sizes="(min-width: 768px) 600px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}
