import { cookies } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:5000";

export async function serverApi(path, method = "GET", body) {
  const cookieStore = await cookies();

  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        Cookie: cookieStore.toString(),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    return { ok: false, status: 503, data: { message: "The server is not answering." } };
  }

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export async function getOrThrow(path) {
  const result = await serverApi(path);
  if (!result.ok) {
    throw new Error(result.data.message || "Could not load this page.");
  }
  return result.data;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  if (!cookieStore.has("token")) return null;

  const result = await serverApi("/auth/me");
  return result.ok ? result.data.user : null;
}
