import ActionButton from "@/components/ui/ActionButton";
import RoleSelect from "@/components/dashboard/RoleSelect";
import StatusBadge from "@/components/booking/StatusBadge";
import { formatDate, formatSlot, formatTaka, paymentText } from "@/lib/format";
import { getOrThrow } from "@/lib/serverApi";
import {
  EmptyState,
  Pager,
  SectionTitle,
  StatBlock,
  Thumbnail,
  dangerLinkClass,
  listClass,
  rowClass,
} from "./DashboardParts";

export default async function AdminDashboard({ tab, user, searchParams }) {
  if (tab === "users") return <Users admin={user} searchParams={searchParams} />;
  if (tab === "payments") return <Payments />;

  const stats = await getOrThrow("/stats");

  return (
    <>
      <h1 className="heading-1">Overview</h1>

      <StatBlock
        stats={[
          { label: "Users", value: stats.users },
          { label: "Bookings", value: stats.bookings },
          { label: "Payments received", value: formatTaka(stats.payments) },
        ]}
      />

      <BookingsChart days={stats.bookingsPerDay} />
    </>
  );
}

function BookingsChart({ days }) {
  const highest = Math.max(1, ...days.map((day) => day.count));

  return (
    <section>
      <SectionTitle>Bookings in the last 7 days</SectionTitle>
      <div className="mt-4 flex h-56 items-end gap-2 rounded-2xl border border-line p-4 sm:gap-6 sm:p-6">
        {days.map((day) => (
          <div key={day.date} className="flex h-full flex-1 flex-col justify-end text-center">
            <span className="text-sm font-semibold tabular-nums">{day.count}</span>
            <div
              className="mx-auto mt-2 min-h-px w-full max-w-12 rounded-t-md bg-ink"
              style={{ height: `${(day.count / highest) * 70}%` }}
            />
            <span className="mt-2 text-xs text-muted">{formatDate(day.date).slice(0, 3)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

async function Users({ admin, searchParams }) {
  const q = searchParams.q || "";
  const askedPage = Number.parseInt(searchParams.page, 10) || 1;
  const query = new URLSearchParams({ q, page: askedPage });
  const { users, total, page, totalPages } = await getOrThrow(`/admin/users?${query}`);

  return (
    <>
      <h1 className="heading-1">Users</h1>
      <p className="mt-2 text-sm text-muted">
        {total} {total === 1 ? "user" : "users"}
      </p>

      <form className="mt-6 flex max-w-[480px] gap-2">
        <input type="hidden" name="tab" value="users" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          aria-label="Search by name or email"
          placeholder="Search by name or email"
          className="field-light min-w-0 flex-1"
        />
        <button type="submit" className="btn btn-outline btn-small">
          Search
        </button>
      </form>

      {users.length === 0 ? (
        <EmptyState text="No users match that search." />
      ) : (
        <ul className={listClass}>
          {users.map((user) => {
            const isMe = user.id === admin.id;

            return (
              <li
                key={user.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 md:grid-cols-[minmax(0,1fr)_150px_110px] md:px-5"
              >
                <div className="col-span-2 min-w-0 md:col-span-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {user.name}
                    {isMe && <span className="text-sm font-normal text-muted">(you)</span>}
                    {user.isBlocked && (
                      <span className="inline-flex h-6 items-center rounded-full bg-danger-soft px-2.5 text-xs font-semibold text-danger">
                        Blocked
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-muted">{user.email}</p>
                </div>

                <RoleSelect user={user} disabled={isMe} />
                {isMe ? (
                  <span />
                ) : (
                  <ActionButton
                    path={`/admin/users/${user.id}/block`}
                    method="PATCH"
                    body={{ blocked: !user.isBlocked }}
                    className="btn btn-outline btn-small"
                  >
                    {user.isBlocked ? "Unblock" : "Block"}
                  </ActionButton>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Pager
        page={page}
        totalPages={totalPages}
        makeLink={(number) =>
          `/dashboard?${new URLSearchParams({ tab: "users", q, page: number })}`
        }
      />
    </>
  );
}

async function Payments() {
  const { bookings } = await getOrThrow("/admin/bookings");

  return (
    <>
      <h1 className="heading-1">Bookings and payments</h1>

      {bookings.length === 0 ? (
        <div className="mt-4">
          <EmptyState text="No bookings have been paid for yet." />
        </div>
      ) : (
        <ul className={`${listClass} mt-8`}>
          {bookings.map((booking) => (
            <li
              key={booking.id}
              className={`${rowClass} md:grid-cols-[48px_minmax(0,1fr)_110px_100px_90px]`}
            >
              <Thumbnail src={booking.turf.photos[0]} />
              <div className="min-w-0">
                <p className="font-semibold">{booking.player?.name || "Deleted user"}</p>
                <p className="text-sm text-muted">
                  {booking.turf.name}. {formatDate(booking.date)},{" "}
                  {formatSlot(booking.hour)}
                </p>
              </div>
              <p className="text-sm md:text-right">
                <span className="block font-medium tabular-nums">{formatTaka(booking.amount)}</span>
                <span className="text-muted">{paymentText(booking)}</span>
              </p>
              <p className="col-start-2 md:col-start-auto md:text-right">
                <StatusBadge status={booking.status} />
              </p>
              <div className="col-span-3 flex flex-wrap md:col-span-1 md:justify-end">
                {["Paid", "Approved"].includes(booking.status) && (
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
          ))}
        </ul>
      )}
    </>
  );
}
