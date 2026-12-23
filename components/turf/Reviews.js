"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/clientApi";

export default function Reviews({ turfId, reviews, user }) {
  const router = useRouter();
  const isPlayer = user && user.role === "player";
  const myReview = isPlayer ? reviews.find((review) => review.player.id === user.id) : null;

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function send(path, method, body) {
    setError("");
    setSending(true);
    try {
      await clientApi(path, method, body);
      setEditing(false);
      router.refresh();
    } catch (problem) {
      setError(problem.message);
    }
    setSending(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const rating = Number(form.get("rating"));
    const comment = form.get("comment").trim();

    if (comment === "") return setError("Write a few words about the turf.");
    if (comment.length > 500) return setError("Keep it under 500 characters.");

    if (myReview) {
      send(`/reviews/${myReview.id}`, "PUT", { rating, comment });
    } else {
      send("/reviews", "POST", { turfId, rating, comment });
    }
  }

  const showForm = isPlayer && (!myReview || editing);

  return (
    <section>
      <h2 className="heading-2">Reviews</h2>

      {reviews.length === 0 && (
        <p className="mt-6 text-fog">No reviews yet. Played here? Be the first to write one.</p>
      )}

      <ul className="mt-6 grid gap-6">
        {reviews.map((review) => (
          <li key={review.id} className="border-b border-night-line pb-6">
            <p className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold">{review.player.name}</span>
              <span className="text-sm text-fog tabular-nums">{review.rating} out of 5</span>
            </p>
            <p className="mt-2 max-w-[60ch] leading-relaxed">{review.comment}</p>

            {myReview && myReview.id === review.id && !editing && (
              <p className="mt-2 flex gap-4 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="h-11 underline underline-offset-4 hover:text-accent"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => send(`/reviews/${review.id}`, "DELETE")}
                  className="h-11 underline underline-offset-4 hover:text-accent"
                >
                  Delete
                </button>
              </p>
            )}
          </li>
        ))}
      </ul>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 grid max-w-[480px] gap-4" noValidate>
          <label>
            <span className="label">Your rating</span>
            <select name="rating" defaultValue={myReview ? myReview.rating : 5} className="field">
              <option value="5">5, great</option>
              <option value="4">4, good</option>
              <option value="3">3, okay</option>
              <option value="2">2, poor</option>
              <option value="1">1, bad</option>
            </select>
          </label>

          <label>
            <span className="label">Your review</span>
            <textarea
              name="comment"
              rows={4}
              maxLength={500}
              defaultValue={myReview ? myReview.comment : ""}
              className="field h-auto py-3"
            />
          </label>

          <div className="flex gap-2">
            <button type="submit" disabled={sending} className="btn btn-secondary">
              {sending ? "Saving" : myReview ? "Save changes" : "Post review"}
            </button>
            {editing && (
              <button type="button" onClick={() => setEditing(false)} className="btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 max-w-[480px] rounded-xl border border-danger px-4 py-3 text-sm">
          {error}
        </p>
      )}

      {!user && (
        <p className="mt-6 text-sm text-fog">
          <a
            href={`/login?next=/turfs/${turfId}`}
            className="font-medium text-chalk underline underline-offset-4 hover:text-accent"
          >
            Log in
          </a>{" "}
          to write a review.
        </p>
      )}
    </section>
  );
}
