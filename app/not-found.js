import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page py-16 md:py-24">
      <h1 className="heading-1">Page not found</h1>
      <p className="mt-3 text-fog">That page does not exist, or you do not have access to it.</p>
      <Link href="/turfs" className="btn btn-primary mt-6">
        Find a turf
      </Link>
    </div>
  );
}
