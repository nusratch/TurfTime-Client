import { redirect } from "next/navigation";
import TurfForm from "@/components/turf/TurfForm";
import { getCurrentUser } from "@/lib/serverApi";

export const metadata = { title: "Add a turf | TurfTime" };

export default async function NewTurfPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/turfs/new");
  if (user.role !== "owner") redirect("/dashboard");

  return (
    <div className="light flex-1 bg-paper text-ink">
      <div className="page pt-8 pb-16 md:pb-24 lg:pt-12">
        <h1 className="heading-1">Add a turf</h1>
        <TurfForm />
      </div>
    </div>
  );
}
