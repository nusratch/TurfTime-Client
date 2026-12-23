import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ActionButton from "@/components/ui/ActionButton";
import { dangerLinkClass } from "@/components/dashboard/DashboardParts";
import PayButton from "@/components/booking/PayButton";
import StatusBadge from "@/components/booking/StatusBadge";
import { formatDate, formatSlot, formatTaka, paymentText } from "@/lib/format";
import { serverApi } from "@/lib/serverApi";

export const metadata = { title: "Your booking | TurfTime" };

const statusNotes = {
  Pending: "This hour is held for you for 15 minutes. Pay to keep it.",
  Paid: "Payment received. The turf owner will confirm your booking.",
  Approved: "The owner has confirmed. See you on the pitch.",
  Completed: "This game has been played.",
  Cancelled: "This booking was cancelled.",
};

export default async function BookingPage({ params, searchParams }) {
  const { id } = await params;
  const { session_id: sessionId } = await searchParams;
  const backFromStripe = Boolean(sessionId);

  let paymentProblem = "";

  if (backFromStripe) {
    const confirmation = await serverApi(`/bookings/${id}/confirm`, "POST");
    if (!confirmation.ok && confirmation.status !== 404) {
      paymentProblem = confirmation.data.message || "We could not check your payment.";
    }
  }

  let result = await serverApi(`/bookings/${id}`);

  if (result.ok && result.data.booking.status === "Pending" && !backFromStripe) {
    const confirmation = await serverApi(`/bookings/${id}/confirm`, "POST");
    if (confirmation.ok) {
      result = await serverApi(`/bookings/${id}`);
    }
  }

  if (result.status === 401) {
    redirect(`/login?next=${encodeURIComponent(`/bookings/${id}`)}`);
  }
  if (result.status === 404 || result.status === 403) {
    notFound();
  }
  if (!result.ok) {
    throw new Error(result.data.message || "Could not load this booking.");
  }

  const booking = result.data.booking;
  const turf = booking.turf;
  const canCancel = ["Pending", "Paid", "Approved"].includes(booking.status);

  return (
    <div className="light flex-1 bg-paper text-ink">
      <div className="page max-w-[44rem] pt-10 pb-16 md:pt-16 md:pb-24">
        <h1 className="heading-1">
          {booking.status === "Paid" && backFromStripe ? "You are booked in" : "Your booking"}
        </h1>
        <p className="mt-3 text-muted">{statusNotes[booking.status]}</p>

        {paymentProblem && (
          <p role="alert" className="mt-6 rounded-xl bg-danger-soft px-4 py-3 font-medium text-danger">
            {paymentProblem}
          </p>
        )}

        <section className="mt-8 overflow-hidden rounded-2xl border border-line">
          <div className="relative aspect-[16/7] bg-surface">
            <Image
              src={turf.photos[0]}
              alt={`${turf.name}, a ${turf.size} turf in ${turf.area}`}
              fill
              preload
              sizes="(min-width: 768px) 704px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold lg:text-2xl">{turf.name}</h2>
              <StatusBadge status={booking.status} />
            </div>

            <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[13px] font-medium text-muted">When</dt>
                <dd className="mt-1 font-medium">
                  {formatDate(booking.date)}, {formatSlot(booking.hour)}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] font-medium text-muted">Where</dt>
                <dd className="mt-1 font-medium">{turf.address}</dd>
              </div>
              <div>
                <dt className="text-[13px] font-medium text-muted">Amount</dt>
                <dd className="mt-1 font-medium tabular-nums">{formatTaka(booking.amount)}</dd>
              </div>
              <div>
                <dt className="text-[13px] font-medium text-muted">Payment</dt>
                <dd className="mt-1 font-medium">{paymentText(booking)}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {booking.status === "Pending" && (
                <PayButton bookingId={booking.id} className="btn btn-ink btn-small" />
              )}
              <Link href="/dashboard" className="btn btn-outline btn-small">
                Go to dashboard
              </Link>
              {canCancel && (
                <ActionButton
                  path={`/bookings/${booking.id}/status`}
                  method="PATCH"
                  body={{ status: "Cancelled" }}
                  className={dangerLinkClass}
                  confirm
                >
                  Cancel booking
                </ActionButton>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
