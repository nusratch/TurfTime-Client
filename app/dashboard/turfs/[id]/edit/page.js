import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reviews from "@/components/turf/Reviews";
import SlotPicker from "@/components/turf/SlotPicker";
import { getCurrentUser, getOrThrow, serverApi } from "@/lib/serverApi";
import { currentDhakaHour, getNextSevenDays } from "@/lib/slots";

export const metadata = { title: "Turf | TurfTime" };

export default async function TurfDetailsPage({ params, searchParams }) {
  const { id } = await params;
  const { hour, date } = await searchParams;

  const days = getNextSevenDays();
  const startDay = Math.max(0, days.findIndex((day) => day.date === date));
  const hourNumber = Number(hour);
  const startHour =
    Number.isInteger(hourNumber) && hourNumber >= 6 && hourNumber <= 23 ? hourNumber : null;

  const result = await serverApi(`/turfs/${id}?date=${days[startDay].date}`);

  if (result.status === 404) {
    notFound();
  }
  if (!result.ok) {
    throw new Error(result.data.message || "Could not load this turf.");
  }
  const turf = result.data.turf;

  const [{ reviews }, user] = await Promise.all([
    getOrThrow(`/turfs/${id}/reviews`),
    getCurrentUser(),
  ]);

  const mapsLink =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(turf.address + ", Dhaka");

  return (
    <div className="page pt-6 pb-28 lg:pb-24">
      <Link
        href="/turfs"
        className="inline-flex h-11 items-center text-[15px] font-medium hover:underline hover:underline-offset-4"
      >
        All turfs
      </Link>

      <div className="-mx-4 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 lg:mx-0 lg:grid lg:h-[440px] lg:grid-cols-3 lg:grid-rows-2 lg:overflow-hidden lg:rounded-3xl lg:px-0">
        {turf.photos.map((photo, index) => (
          <div
            key={photo}
            className={`relative aspect-[4/3] w-[85%] shrink-0 snap-center overflow-hidden rounded-2xl bg-night-2 lg:aspect-auto lg:w-auto lg:rounded-none ${
              index > 0 ? "" : turf.photos.length === 1 ? "lg:col-span-3 lg:row-span-2" : "lg:col-span-2 lg:row-span-2"
            }`}
          >
            <Image
              src={photo}
              alt={`${turf.name}, photo ${index + 1}`}
              fill
              preload={index === 0}
              sizes="(min-width: 1024px) 800px, 85vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-16 gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_auto_auto_auto_1fr]">
        <div>
          <h1 className="heading-1">{turf.name}</h1>
          <p className="mt-3 text-lg text-fog">
            {turf.area}, {turf.size}
          </p>
        </div>

        <div className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-5 lg:row-start-1 lg:self-start">
          <SlotPicker
            turf={turf}
            days={days}
            startDay={startDay}
            startHour={startHour}
            user={user}
            currentHour={currentDhakaHour()}
          />
        </div>

        <p className="max-w-[60ch] text-lg leading-relaxed">{turf.description}</p>

        <section className={turf.facilities.length === 0 ? "hidden" : ""}>
          <h2 className="heading-2">What you get</h2>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {turf.facilities.map((facility) => (
              <li
                key={facility}
                className="flex h-12 items-center border-b border-night-line"
              >
                {facility}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="heading-2">Where it is</h2>
          <p className="mt-6 text-lg">{turf.address}</p>
          <a
            href={mapsLink}
            className="mt-2 inline-flex h-11 items-center font-medium underline underline-offset-4 hover:text-accent"
          >
            Open in Google Maps
          </a>
        </section>

        <Reviews turfId={turf.id} reviews={reviews} user={user} />
      </div>
    </div>
  );
}
import { notFound, redirect } from "next/navigation";
import TurfForm from "@/components/turf/TurfForm";
import { getCurrentUser, serverApi } from "@/lib/serverApi";

export const metadata = { title: "Edit turf | TurfTime" };

export default async function EditTurfPage({ params }) {
  const { id } = await params;

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/dashboard/turfs/${id}/edit`);

  const result = await serverApi(`/turfs/${id}`);
  if (!result.ok || result.data.turf.owner !== user.id) {
    notFound();
  }

  return (
    <div className="light flex-1 bg-paper text-ink">
      <div className="page pt-8 pb-16 md:pb-24 lg:pt-12">
        <h1 className="heading-1">Edit turf</h1>
        <TurfForm turf={result.data.turf} />
      </div>
    </div>
  );
}