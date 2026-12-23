import Link from "next/link";

const linkClass = "flex h-11 items-center text-[15px] hover:underline hover:underline-offset-4";

export default function Footer() {
  return (
    <footer className="border-t border-night-line bg-night text-chalk">
      <div className="page grid gap-8 py-12 md:grid-cols-[2fr_1fr_1fr] md:py-16">
        <div>
          <p className="text-lg font-extrabold tracking-tight font-stretch-expanded">
            TurfTime
          </p>
          <p className="mt-2 text-fog">Football turfs across Dhaka.</p>
        </div>

        <div>
          <p className="text-[13px] text-fog">Players</p>
          <Link href="/turfs" className={linkClass}>
            Find a turf
          </Link>
          <Link href="/dashboard" className={linkClass}>
            My bookings
          </Link>
          <Link href="/login" className={linkClass}>
            Log in
          </Link>
        </div>

        <div>
          <p className="text-[13px] text-fog">Owners</p>
          <Link href="/register?role=owner" className={linkClass}>
            List your turf
          </Link>
          <Link href="/dashboard" className={linkClass}>
            Owner dashboard
          </Link>
        </div>
      </div>

      <div className="page border-t border-night-line py-6 text-[13px] text-fog">
        <p>TurfTime, Dhaka. Photos from Unsplash and Pexels.</p>
      </div>
    </footer>
  );
}
