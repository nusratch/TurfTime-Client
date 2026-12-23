"use client";

export default function ErrorPage({ reset }) {
  return (
    <div className="page py-16 md:py-24">
      <h1 className="heading-1">This page did not load</h1>
      <p className="mt-3 max-w-[50ch] text-fog">
        Something went wrong on our side. Your bookings are safe. Try again in a moment.
      </p>
      <button type="button" onClick={() => reset()} className="btn btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
