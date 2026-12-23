import { notFound, redirect } from "next/navigation";
import TurfForm from "@/components/turf/TurfForm";
import { getCurrentUser, serverApi } from "@/lib/serverApi";

export const metadata = { title: "Edit turf | TurfTime" };

export default async function EditTurfPage({ params }) {
  const { id } = await params;

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/dashboard/turfs/${id}/edit`);

  const result = await serverApi(`/turfs/${id}`);
  if (!result.ok || result.data.turf.owner !== user.id) {
    notFound();
  }

  return (
    <div className="light flex-1 bg-paper text-ink">
      <div className="page pt-8 pb-16 md:pb-24 lg:pt-12">
        <h1 className="heading-1">Edit turf</h1>
        <TurfForm turf={result.data.turf} />
      </div>
    </div>
  );
}
