import Image from "next/image";
import Link from "next/link";
import { formatHour, formatTaka } from "@/lib/format";
import { getFreeEveningHours } from "@/lib/slots";

export default function TurfCard({ turf, currentHour }) {
  const freeHours = getFreeEveningHours(turf, currentHour);

  return (
    <Link href={`/turfs/${turf.id}`} className="group block rounded-2xl">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-night-2 sm:aspect-[4/5]">
        <Image
          src={turf.photos[0]}
          alt={`${turf.name}, a ${turf.size} turf in ${turf.area}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
        />
        <p className="absolute bottom-3 left-3 flex h-8 items-center rounded-full bg-chalk px-3 text-sm font-semibold text-night tabular-nums">
          {formatTaka(turf.pricePerHour)} / hr
        </p>
      </div>

      <h3 className="heading-3 mt-4 line-clamp-2 group-hover:underline group-hover:underline-offset-4">
        {turf.name}
      </h3>
      <p className="mt-1 text-sm text-fog">
        {turf.area}, {turf.size}
      </p>
      <p className="mt-2 text-sm">
        {freeHours.length > 0 ? (
          `Free tonight from ${formatHour(freeHours[0])}`
        ) : (
          <span className="text-fog">Full tonight</span>
        )}
      </p>
    </Link>
  );
}
