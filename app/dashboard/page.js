import Link from "next/link";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import OwnerDashboard from "@/components/dashboard/OwnerDashboard";
import PlayerDashboard from "@/components/dashboard/PlayerDashboard";
import { getCurrentUser } from "@/lib/serverApi";

export const metadata = { title: "Dashboard | TurfTime" };

const roleNames = { player: "Player", owner: "Turf owner", admin: "Admin" };

const menus = {
  player: [
    { tab: "overview", label: "Overview" },
    { tab: "bookings", label: "My bookings" },
    { tab: "reviews", label: "My reviews" },
  ],
  owner: [
    { tab: "overview", label: "Overview" },
    { tab: "turfs", label: "My turfs" },
    { tab: "bookings", label: "All bookings" },
  ],
  admin: [
    { tab: "overview", label: "Overview" },
    { tab: "users", label: "Users" },
    { tab: "payments", label: "Bookings and payments" },
  ],
};

export default async function DashboardPage({ searchParams }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const params = await searchParams;
  const menu = menus[user.role];
  const tab = menu.some((item) => item.tab === params.tab) ? params.tab : "overview";

  return (
    <div className="light flex-1 bg-paper text-ink">
      <div className="page pt-8 pb-16 md:pb-24 lg:pt-12">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Dashboard" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
           <div className="mb-3 hidden lg:block">
              <p className="truncate font-medium">{user.name}</p>
              <p className="text-sm text-muted">{roleNames[user.role]} account</p>
            </div>
            <ul className="flex gap-1 lg:flex-col">
              {menu.map((item) => (
                <li key={item.tab}>
                  <Link
                    href={item.tab === "overview" ? "/dashboard" : `/dashboard?tab=${item.tab}`}
                    aria-current={item.tab === tab ? "page" : undefined}
                    className={`flex h-11 items-center rounded-xl px-3 whitespace-nowrap ${
                      item.tab === tab ? "bg-surface font-semibold" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            {user.role === "player" && <PlayerDashboard tab={tab} />}
            {user.role === "owner" && <OwnerDashboard tab={tab} />}
            {user.role === "admin" && (
              <AdminDashboard tab={tab} user={user} searchParams={params} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
