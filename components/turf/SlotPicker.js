"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { clientApi } from "@/lib/clientApi";
import { formatHour, formatSlot, formatTaka } from "@/lib/format";
import { HOUR_GROUPS } from "@/lib/slots";

export default function SlotPicker({ turf, days, startDay, startHour, user, currentHour }) {
  const [dayIndex, setDayIndex] = useState(startDay);
  const [hour, setHour] = useState(startHour);
  const [bookedHours, setBookedHours] = useState(turf.bookedHours);
  const [loadingDay, setLoadingDay] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");

  const latestRequest = useRef(0);

  const day = days[dayIndex];

  function isTaken(slotHour) {
    const hasPassed = dayIndex === 0 && slotHour <= currentHour;
    return hasPassed || !turf.openHours.includes(slotHour) || bookedHours.includes(slotHour);
  }

  async function loadBookedHours(index) {
    const request = ++latestRequest.current;
    setLoadingDay(true);

    let hours = [];
    let problem = "";
    try {
      const data = await clientApi(`/turfs/${turf.id}?date=${days[index].date}`);
      hours = data.turf.bookedHours;
    } catch (failure) {
      problem = failure.message;
    }

    if (request !== latestRequest.current) return;

    setBookedHours(hours);
    if (problem) setError(problem);
    setLoadingDay(false);
  }

  function chooseDay(index) {
    setDayIndex(index);
    setHour(null);
    setError("");
    loadBookedHours(index);
  }

  async function bookAndPay() {
    setError("");
    setBooking(true);

    let saved;
    try {
      saved = await clientApi("/bookings", "POST", { turfId: turf.id, date: day.date, hour });
    } catch (problem) {
      setError(problem.message);
      setBooking(false);
      setHour(null);
      loadBookedHours(dayIndex);
      return;
    }

    try {
      const checkout = await clientApi(`/bookings/${saved.booking.id}/checkout`, "POST");
      window.location.assign(checkout.url);
    } catch (problem) {
      await clientApi(`/bookings/${saved.booking.id}/status`, "PATCH", {
        status: "Cancelled",
      }).catch(() => {});
      setError(problem.message);
      setBooking(false);
      loadBookedHours(dayIndex);
    }
  }

  const hasPick = hour !== null && !isTaken(hour);
  const dayText = `${day.weekday} ${day.dayNumber} ${day.month}`;
  const loginLink = `/login?next=${encodeURIComponent(`/turfs/${turf.id}?date=${day.date}&hour=${hour}`)}`;
  const canBook = user && user.role === "player";

  function renderBookButton(short) {
    if (!user) {
      return (
        <Link href={loginLink} className={`btn btn-primary ${short ? "" : "mt-4 w-full"}`}>
          Log in to book
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={bookAndPay}
        disabled={booking || !canBook}
        className={`btn btn-primary ${short ? "" : "mt-4 w-full"}`}
      >
        {booking
          ? "One moment"
          : short
            ? "Book and pay"
            : `Book and pay ${formatTaka(turf.pricePerHour)}`}
      </button>
    );
  }

  return (
    <>
      <aside
        id="book"
        className="scroll-mt-24 rounded-3xl border border-night-line bg-night-2 p-5 md:p-6"
      >
        <p className="text-2xl font-bold tabular-nums">
          {formatTaka(turf.pricePerHour)}
          <span className="text-base font-normal text-fog"> an hour</span>
        </p>

        <p className="label mt-6">Day</p>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:-mx-6 md:px-6 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0">
          {days.map((item, index) => (
            <button
              key={item.date}
              type="button"
              onClick={() => chooseDay(index)}
              aria-pressed={index === dayIndex}
              className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl border lg:w-auto transition-colors duration-150 active:scale-[0.98] ${
                index === dayIndex
                  ? "border-accent bg-accent font-semibold text-night"
                  : "border-night-edge bg-night hover:border-chalk"
              }`}
            >
              <span className="text-xs">{item.weekday}</span>
              <span className="text-lg font-semibold tabular-nums">{item.dayNumber}</span>
            </button>
          ))}
        </div>

        <div aria-busy={loadingDay} inert={loadingDay} className={loadingDay ? "opacity-50" : ""}>
          {HOUR_GROUPS.map((group) => (
            <div key={group.label} className="mt-4">
              <p className="label text-fog">{group.label}</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
                {group.hours.map((slotHour) => {
                  const taken = isTaken(slotHour);
                  const selected = slotHour === hour && !taken;

                  let slotClass = "border-night-edge bg-night hover:border-chalk";
                  if (taken) {
                    slotClass = "border-transparent bg-night text-fog/50 line-through";
                  }
                  if (selected) {
                    slotClass = "border-accent bg-accent font-semibold text-night";
                  }

                  return (
                    <button
                      key={slotHour}
                      type="button"
                      disabled={taken}
                      onClick={() => setHour(slotHour)}
                      aria-pressed={selected}
                      className={`h-12 rounded-xl border text-sm font-medium whitespace-nowrap tabular-nums transition-colors duration-150 active:scale-[0.98] disabled:cursor-not-allowed ${slotClass}`}
                    >
                      {formatHour(slotHour)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-fog">
          Crossed out hours are taken, closed or have passed.
          {dayIndex === 0 && " For an earlier hour, choose another day above."}
        </p>

        <div className="mt-6 border-t border-night-line pt-6">
          {error && (
            <p role="alert" className="mb-4 rounded-xl border border-danger px-4 py-3 text-sm">
              {error}
            </p>
          )}

          {hasPick ? (
            <>
              <p className="font-medium">
                {dayText}, {formatSlot(hour)}
              </p>
              {renderBookButton(false)}
              <p className="mt-3 text-sm text-fog">
                {user && !canBook
                  ? "Only player accounts can book a turf."
                  : "You pay now. The owner confirms after."}
              </p>
            </>
          ) : (
            <button type="button" disabled className="btn btn-primary w-full">
              Pick an hour
            </button>
          )}
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-night-line bg-night lg:hidden">
        <div className="page flex items-center justify-between gap-4 py-3">
          {hasPick ? (
            <>
              <p className="min-w-0 text-sm">
                <span className="block font-semibold">
                  {day.weekday} {day.dayNumber}, {formatHour(hour)}
                </span>
                <span className="text-fog tabular-nums">{formatTaka(turf.pricePerHour)}</span>
              </p>
              {renderBookButton(true)}
            </>
          ) : (
            <>
              <p className="font-semibold tabular-nums">
                {formatTaka(turf.pricePerHour)}
                <span className="font-normal text-fog"> an hour</span>
              </p>
              <a href="#book" className="btn btn-primary">
                Pick an hour
              </a>
            </>
          )}
        </div>
      </div>
    </>
  );
}
