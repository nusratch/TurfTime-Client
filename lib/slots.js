export const HOUR_GROUPS = [
  { label: "Morning", hours: [6, 7, 8, 9, 10, 11] },
  { label: "Afternoon", hours: [12, 13, 14, 15, 16] },
  { label: "Evening", hours: [17, 18, 19, 20, 21, 22, 23] },
];

const EVENING_HOURS = HOUR_GROUPS[2].hours;
const DHAKA = "Asia/Dhaka";

export function currentDhakaHour() {
  return Number(
    new Date().toLocaleString("en-GB", { timeZone: DHAKA, hour: "2-digit", hourCycle: "h23" })
  );
}

export function getFreeEveningHours(turf, currentHour) {
  return EVENING_HOURS.filter(
    (hour) => hour > currentHour && turf.openHours.includes(hour) && !turf.bookedHours.includes(hour)
  );
}

export function todayInDhaka() {
  return new Date().toLocaleDateString("en-CA", { timeZone: DHAKA });
}

export function getNextSevenDays() {
  const today = todayInDhaka();
  const days = [];

  for (let i = 0; i < 7; i++) {
    const day = new Date(today + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() + i);
    const show = (options) => day.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

    days.push({
      date: day.toISOString().slice(0, 10),
      weekday: i === 0 ? "Today" : show({ weekday: "short" }),
      dayNumber: show({ day: "numeric" }),
      month: show({ month: "short" }),
    });
  }
  return days;
}
