import Image from "next/image";
import Link from "next/link";
import ActionButton from "@/components/ui/ActionButton";
import PayButton from "@/components/booking/PayButton";
import StatusBadge from "@/components/booking/StatusBadge";
import { formatDate, formatSlot, formatTaka, paymentText } from "@/lib/format";
import { getOrThrow } from "@/lib/serverApi";
import { currentDhakaHour, todayInDhaka } from "@/lib/slots";
import {
  EmptyState,
  SectionTitle,
  StatBlock,
  Thumbnail,
  dangerLinkClass,
  listClass,
  rowClass,
} from "./DashboardParts";

export default async function PlayerDashboard({ tab }) {
  if (tab === "reviews") return <MyReviews />;

  const { bookings } = await getOrThrow("/bookings/mine");
  if (tab === "bookings") {
    return (
      <>
        <Heading title="My bookings" />
        <BookingList bookings={bookings} />
      </>
    );
  }

  const stats = await getOrThrow("/stats");

  const today = todayInDhaka();
  const currentHour = currentDhakaHour();
  const nextGame = bookings
    .filter((booking) => ["Paid", "Approved"].includes(booking.status))
    .filter((booking) => booking.date > today || (booking.date === today && booking.hour > currentHour))
    .toSorted((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour)[0];

  return (
    <>
      <Heading title="Your bookings" />
      {nextGame && <NextGame booking={nextGame} />}

      <StatBlock
        stats={[
          { label: "Upcoming games", value: stats.upcoming },
          { label: "Games played", value: stats.played },
          { label: "Total spent", value: formatTaka(stats.spent) },
        ]}
      />

      <SectionTitle>Recent bookings</SectionTitle>
      <BookingList bookings={bookings.slice(0, 5)} />
    </>
  );
}

function Heading({ title }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="heading-1">{title}</h1>
      <Link href="/turfs" className="btn btn-ink self-start">
        Find a turf
      </Link>
    </div>
  );
}

function NextGame({ booking }) {
  const turf = booking.turf;
  const mapsLink =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(turf.address + ", Dhaka");

  return (
    <section className="mt-8 grid overflow-hidden rounded-2xl border border-line md:grid-cols-[280px_minmax(0,1fr)]">
      <div className="relative aspect-[16/9] bg-surface md:aspect-auto md:min-h-[210px]">
        <Image
          src={turf.photos[0]}
          alt={`${turf.name}, a ${turf.size} turf in ${turf.area}`}
          fill
          sizes="(min-width: 768px) 280px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="p-5 md:p-6">
        <p className="text-[13px] font-medium text-muted">Next game</p>
        <h2 className="mt-1 text-xl font-bold lg:text-2xl">{turf.name}</h2>
        <p className="mt-2 font-medium">
          {formatDate(booking.date)}, {formatSlot(booking.hour)}
        </p>
        <p className="mt-1 text-sm text-muted">{turf.address}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <a href={mapsLink} className="btn btn-outline btn-small">
            Get directions
          </a>
          <ActionButton
            path={`/bookings/${booking.id}/status`}
            method="PATCH"
            body={{ status: "Cancelled" }}
            className={dangerLinkClass} confirm
          >
            Cancel booking
          </ActionButton>
        </div>
      </div>
    </section>
  );
}

function BookingList({ bookings }) {
  if (bookings.length === 0) {
    return (
      <EmptyState
        text="You have no bookings yet. Pick a turf and an hour to play."
        linkText="Find a turf"
        href="/turfs"
      />
    );
  }

  return (
    <ul className={listClass}>
      {bookings.map((booking) => {
        const canCancel = ["Pending", "Paid", "Approved"].includes(booking.status);

        return (
          <li
            key={booking.id}
            className={`${rowClass} md:grid-cols-[48px_minmax(0,1fr)_120px_100px_190px]`}
          >
            <Thumbnail src={booking.turf.photos[0]} />
            <div className="min-w-0">
              <p className="font-semibold">
                <Link href={`/bookings/${booking.id}`} className="hover:underline hover:underline-offset-4">
                  {booking.turf.name}
                </Link>
              </p>
              <p className="text-sm text-muted">
                {formatDate(booking.date)}, {formatSlot(booking.hour)}
              </p>
            </div>
            <p className="md:order-2 md:text-right">
              <StatusBadge status={booking.status} />
            </p>
            <p className="col-span-2 col-start-2 text-sm md:order-1 md:col-span-1 md:col-start-auto md:text-right">
              <span className="font-medium tabular-nums md:block">{formatTaka(booking.amount)}</span>
              <span className="text-muted"> {paymentText(booking)}</span>
            </p>
            <div className="col-span-3 flex flex-wrap items-center gap-2 md:order-3 md:col-span-1 md:justify-end">
              {booking.status === "Pending" && (
                <PayButton bookingId={booking.id} className="btn btn-ink btn-small" />
              )}
              {canCancel && (
                <ActionButton
                  path={`/bookings/${booking.id}/status`}
                  method="PATCH"
                  body={{ status: "Cancelled" }}
                  className={dangerLinkClass} confirm
                >
                  Cancel
                </ActionButton>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

async function MyReviews() {
  const { reviews } = await getOrThrow("/reviews/mine");

  return (
    <>
      <h1 className="heading-1">My reviews</h1>

      {reviews.length === 0 ? (
        <EmptyState
          text="You have not written a review yet. Open a turf you played at to write one."
          linkText="Find a turf"
          href="/turfs"
        />
      ) : (
        <ul className={`${listClass} mt-8`}>
          {reviews.map((review) => (
            <li key={review.id} className={`${rowClass} md:grid-cols-[48px_minmax(0,1fr)_180px]`}>
              <Thumbnail src={review.turf.photos[0]} />
              <div className="col-span-2 min-w-0 md:col-span-1">
                <p className="font-semibold">
                  {review.turf.name}
                  <span className="ml-2 text-sm font-normal text-muted tabular-nums">
                    {review.rating} out of 5
                  </span>
                </p>
                <p className="mt-1 text-sm text-muted">{review.comment}</p>
              </div>
              <div className="col-span-3 flex flex-wrap items-center gap-2 md:col-span-1 md:justify-end">
                <Link href={`/turfs/${review.turf.id}`} className="btn btn-outline btn-small">
                  Edit
                </Link>
                <ActionButton path={`/reviews/${review.id}`} method="DELETE" className={dangerLinkClass} confirm>
                  Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
