"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/clientApi";
import { areas, sizes, turfPhotos } from "@/lib/constants";

const BACK_LINK = "/dashboard?tab=turfs";

export default function TurfForm({ turf }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    const price = Number(values.pricePerHour);

    if (values.name.trim() === "") return setError("Enter the turf name.");
    if (values.address.trim() === "") return setError("Enter the address.");
    if (!Number.isInteger(price) || price < 100 || price > 100000) {
      return setError("Price per hour must be a whole number from 100 to 100,000.");
    }
    if (values.description.trim() === "") return setError("Describe the turf in a sentence or two.");

    setError("");
    setSending(true);
    try {
      if (turf) {
        await clientApi(`/turfs/${turf.id}`, "PUT", values);
      } else {
        await clientApi("/turfs", "POST", values);
      }
      router.push(BACK_LINK);
      router.refresh();
    } catch (problem) {
      setError(problem.message);
      setSending(false);
    }
  }

  const chosenPhoto = turf ? turf.photos[0] : turfPhotos[0];

  return (
    <form onSubmit={handleSubmit} className="mt-8 grid max-w-[640px] gap-5" noValidate>
      <label>
        <span className="label">Turf name</span>
        <input name="name" defaultValue={turf?.name} maxLength={60} className="field-light w-full" />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          <span className="label">Area</span>
          <select name="area" defaultValue={turf?.area || areas[0]} className="field-light w-full">
            {areas.map((area) => (
              <option key={area}>{area}</option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Pitch size</span>
          <select name="size" defaultValue={turf?.size || sizes[0]} className="field-light w-full">
            {sizes.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        <span className="label">Address</span>
        <input name="address" defaultValue={turf?.address} maxLength={120} className="field-light w-full" />
      </label>

      <label>
        <span className="label">Price per hour, in taka</span>
        <input
          name="pricePerHour"
          inputMode="numeric"
          defaultValue={turf?.pricePerHour}
          className="field-light w-full sm:w-48"
        />
      </label>

      <label>
        <span className="label">Description</span>
        <textarea
          name="description"
          rows={4}
          maxLength={600}
          defaultValue={turf?.description}
          className="field-light h-auto w-full py-3"
        />
      </label>

      <label>
        <span className="label">What players get</span>
        <input
          name="facilities"
          defaultValue={turf?.facilities.join(", ")}
          placeholder="Floodlights, Parking, Changing room"
          className="field-light w-full"
        />
        <span className="mt-2 block text-sm text-muted">Separate each one with a comma.</span>
      </label>

      <fieldset>
        <legend className="label">Photo</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {turfPhotos.map((photo, index) => (
            <label
              key={photo}
              className="relative block aspect-[4/3] cursor-pointer overflow-hidden rounded-xl bg-surface has-checked:outline-3 has-checked:outline-offset-2 has-checked:outline-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="photo"
                value={photo}
                defaultChecked={photo === chosenPhoto}
                className="sr-only"
              />
              <Image src={photo} alt={`Photo ${index + 1}`} fill sizes="130px" className="object-cover" />
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={sending} className="btn btn-ink">
          {sending ? "Saving" : turf ? "Save changes" : "Add turf"}
        </button>
        <Link href={BACK_LINK} className="btn btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
