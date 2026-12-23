"use client";

import { useState } from "react";
import { clientApi } from "@/lib/clientApi";

export default function PayButton({ bookingId, className }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setError("");
    setSending(true);
    try {
      const checkout = await clientApi(`/bookings/${bookingId}/checkout`, "POST");
      window.location.assign(checkout.url);
    } catch (problem) {
      setError(problem.message);
      setSending(false);
    }
  }

  return (
    <>
      <button type="button" onClick={pay} disabled={sending} className={className}>
        {sending ? "One moment" : "Pay now"}
      </button>
      {error && (
        <span role="alert" className="basis-full text-sm font-medium text-danger">
          {error}
        </span>
      )}
    </>
  );
}
