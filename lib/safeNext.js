export function safeNext(value) {
  const isOwnPath = typeof value === "string" && /^\/(?![/\\])[^\\\s\u0000-\u001f]*$/.test(value);
  return isOwnPath ? value : "/dashboard";
}
