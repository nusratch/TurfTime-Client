"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/clientApi";

export default function LogoutButton({ className }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);

  async function logOut() {
    setSending(true);
    try {
      await clientApi("/auth/logout", "POST");
      router.push("/");
      router.refresh();
    } catch {
    }
    setSending(false);
  }

  return (
    <button type="button" onClick={logOut} disabled={sending} className={className}>
      Log out
    </button>
  );
}
