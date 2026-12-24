import Link from "next/link";
import LogoutButton from "@/components/layout/LogoutButton";
import { getCurrentUser } from "@/lib/serverApi";

const linkClass =
  "flex h-11 items-center rounded-xl px-3 text-[15px] font-medium whitespace-nowrap hover:underline hover:underline-offset-4";

export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-night-line bg-night">
      <nav className="page flex h-16 items-center justify-between gap-3 md:h-18">
        <Link
          href="/"
          className="text-lg font-extrabold tracking-tight font-stretch-expanded"
        >
          TurfTime
        </Link>

        <div className="flex items-center gap-1">
          <Link href="/turfs" className={`${linkClass} hidden min-[420px]:flex`}>
            Find a turf
          </Link>

          {user ? (
            <>
              {user.role === "owner" && (
                <Link href="/dashboard/turfs/new" className={`${linkClass} hidden md:flex`}>
                  List your turf
                </Link>
              )}
              <Link href="/dashboard" className={linkClass}>
                Dashboard
              </Link>
              <LogoutButton className={linkClass} />
            </>
          ) : (
            <>
                          <Link href="/register?next=/turfs" className={`${linkClass} hidden sm:flex`}>
                Book your turf
              </Link>
              <Link href="/login" className={linkClass}>
                Log in
              </Link>
              <Link
                href="/register"
                className="btn btn-primary btn-small ml-1 sm:ml-2"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
