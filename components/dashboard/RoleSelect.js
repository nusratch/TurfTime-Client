"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/clientApi";

export default function RoleSelect({ user, disabled }) {
  const router = useRouter();
  const [role, setRole] = useState(user.role);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function changeRole(event) {
    const chosen = event.target.value;
    setError("");
    setRole(chosen);
    setSending(true);
    try {
      await clientApi(`/admin/users/${user.id}/role`, "PATCH", { role: chosen });
      router.refresh();
    } catch (problem) {
      setRole(user.role);
      setError(problem.message);
    }
    setSending(false);
  }

  return (
    <div>
      <select
        value={role}
        onChange={changeRole}
        disabled={disabled || sending}
        aria-label={`Role for ${user.name}`}
        className="field-light w-full disabled:opacity-50"
      >
        <option value="player">Player</option>
        <option value="owner">Turf owner</option>
        <option value="admin">Admin</option>
      </select>
      {error && (
        <p role="alert" className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
