export function formatTaka(amount) {
  return "৳" + amount.toLocaleString("en-US");
}

export function formatHour(hour) {
  const h = hour % 24;
  const suffix = h < 12 ? "AM" : "PM";
  const twelveHour = h % 12 === 0 ? 12 : h % 12;
  return `${twelveHour} ${suffix}`;
}

export function formatSlot(hour) {
  return `${formatHour(hour)} to ${formatHour(hour + 1)}`;
}

export function formatDate(dateText) {
  return new Date(dateText + "T00:00:00Z").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function paymentText(booking) {
  if (booking.refunded) return "Refunded";
  return booking.paid ? "Paid" : "Not paid";
}
