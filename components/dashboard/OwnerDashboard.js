import Link from "next/link";
import ActionButton from "@/components/ui/ActionButton";
import StatusBadge from "@/components/booking/StatusBadge";
import { formatDate, formatSlot, formatTaka, paymentText } from "@/lib/format";
import { getOrThrow } from "@/lib/serverApi";
import {
  EmptyState,
  SectionTitle,
  StatBlock,
  Thumbnail,
  dangerLinkClass,
  listClass,
  rowClass,
} from "./DashboardParts";

export default async function OwnerDashboard({ tab }) {
  if (tab === "turfs") return <MyTurfs />;

  const { bookings } = await getOrThrow("/bookings/owner");
  if (tab === "bookings") {
    return (
      <>
        <h1 className="heading-1">All bookings</h1>
        <BookingList bookings={bookings} emptyText="Nobody has booked your turfs yet." />
      </>
    );
  }

  const stats = await getOrThrow("/stats");
  const waiting = bookings.filter((booking) => ["Paid", "Approved"].includes(booking.status));

  return (
    <>
      <h1 className="heading-1">Booking requests</h1>

      <StatBlock
        stats={[
          { label: "Waiting for you", value: stats.waiting },
          { label: "Bookings this month", value: stats.bookingsThisMonth },
          { label: "Earned this month", value: formatTaka(stats.earnedThisMonth) },
        ]}
      />

      <SectionTitle>Waiting for you</SectionTitle>
      {stats.turfs === 0 ? (
        <EmptyState
          text="You have not listed a turf yet. Add one so players can book it."
          linkText="Add a turf"
          href="/dashboard/turfs/new"
        />
      ) : (
        <BookingList bookings={waiting} emptyText="Nothing is waiting. New paid bookings show up here." />
      )}
    </>
  );
}

function BookingList({ bookings, emptyText }) {
  if (bookings.length === 0) {
    return <EmptyState text={emptyText} />;
  }

  return (
    <ul className={listClass}>
      {bookings.map((booking) => {
        const statusPath = `/bookings/${booking.id}/status`;

        return (
          <li
            key={booking.id}
            className={`${rowClass} md:grid-cols-[48px_minmax(0,1fr)_110px_100px_220px]`}
          >
            <Thumbnail src={booking.turf.photos[0]} />
            <div className="min-w-0">
              <p className="font-semibold">{booking.player.name}</p>
              <p className="text-sm text-muted">
                {booking.turf.name}. {formatDate(booking.date)}, {formatSlot(booking.hour)}
              </p>
            </div>
            <p className="text-sm md:text-right">
              <span className="block font-medium tabular-nums">{formatTaka(booking.amount)}</span>
              <span className="text-muted">{paymentText(booking)}</span>
            </p>
            <p className="col-start-2 md:col-start-auto md:text-right">
              <StatusBadge status={booking.status} />
            </p>
            <div className="col-span-3 flex flex-wrap gap-2 md:col-span-1 md:justify-end">
              {booking.status === "Paid" && (
                <>
                  <ActionButton
                    path={statusPath}
                    method="PATCH"
                    body={{ status: "Approved" }}
                    className="btn btn-ink btn-small flex-1 md:flex-none"
                  >
                    Approve
                  </ActionButton>
                  <ActionButton
                    path={statusPath}
                    method="PATCH"
                    body={{ status: "Cancelled" }}
                    className="btn btn-outline btn-small flex-1 md:flex-none"
                  >
                    Decline
                  </ActionButton>
                </>
              )}
              {booking.status === "Approved" && (
                <ActionButton
                  path={statusPath}
                  method="PATCH"
                  body={{ status: "Completed" }}
                  className="btn btn-outline btn-small flex-1 md:flex-none"
                >
                  Mark completed
                </ActionButton>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

async function MyTurfs() {
  const { turfs } = await getOrThrow("/turfs/mine");

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="heading-1">My turfs</h1>
        <Link href="/dashboard/turfs/new" className="btn btn-ink self-start">
          Add a turf
        </Link>
      </div>

      {turfs.length === 0 ? (
        <div className="mt-4">
          <EmptyState text="You have not listed a turf yet." />
        </div>
      ) : (
        <ul className={`${listClass} mt-8`}>
          {turfs.map((turf) => (
            <li key={turf.id} className={`${rowClass} md:grid-cols-[48px_minmax(0,1fr)_120px_270px]`}>
              <Thumbnail src={turf.photos[0]} />
              <div className="col-span-2 min-w-0 md:col-span-1">
                <p className="font-semibold">
                  <Link href={`/turfs/${turf.id}`} className="hover:underline hover:underline-offset-4">
                    {turf.name}
                  </Link>
                </p>
                <p className="text-sm text-muted">
                  {turf.area}, {turf.size}
                </p>
                <p className="mt-1 text-sm font-medium tabular-nums md:hidden">
                  {formatTaka(turf.pricePerHour)} / hr
                </p>
              </div>
              <p className="hidden font-medium tabular-nums md:block md:text-right">
                {formatTaka(turf.pricePerHour)} / hr
              </p>
              <div className="col-span-3 flex flex-wrap items-center gap-2 md:col-span-1 md:justify-end">
                <Link href={`/dashboard/turfs/${turf.id}/edit`} className="btn btn-outline btn-small">
                  Edit turf and slots
                </Link>
                <ActionButton path={`/turfs/${turf.id}`} method="DELETE" className={dangerLinkClass} confirm>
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
