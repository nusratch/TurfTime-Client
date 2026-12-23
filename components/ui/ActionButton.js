"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/clientApi";

export default function ActionButton({ path, method, body, className, confirm, children }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);

  async function handleClick() {
    if (confirm && !asking) {
      setAsking(true);
      return;
    }

    setAsking(false);
    setError("");
    setSending(true);
    try {
      await clientApi(path, method, body);
      router.refresh();
    } catch (problem) {
      setError(problem.message);
    }
    setSending(false);
  }

  return (
    <>
      <button type="button" onClick={handleClick} disabled={sending} className={className}>
        {sending ? "One moment" : asking ? "Yes, I am sure" : children}
      </button>
      {asking && (
        <button type="button" onClick={() => setAsking(false)} className="h-11 px-2 text-sm font-medium">
          Keep it
        </button>
      )}
      {error && (
        <span role="alert" className="basis-full text-sm font-medium text-danger">
          {error}
        </span>
      )}
    </>
  );
}
