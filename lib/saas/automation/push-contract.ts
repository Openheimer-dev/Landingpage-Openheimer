/** Only browser push services are accepted: endpoints must never turn into a server-side fetch proxy. */
export function validatePushSubscription(raw: unknown) {
  if (!raw || typeof raw !== "object") throw new Error("Invalid subscription");
  const value = raw as Record<string, unknown>;
  if (typeof value.endpoint !== "string" || value.endpoint.length > 2048)
    throw new Error("Invalid endpoint");
  const endpoint = new URL(value.endpoint);
  if (
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password ||
    endpoint.port ||
    ![
      "fcm.googleapis.com",
      "updates.push.services.mozilla.com",
      "web.push.apple.com",
    ].includes(endpoint.hostname)
  )
    throw new Error("Unsupported push service");
  const keys = value.keys as Record<string, unknown> | undefined;
  if (
    !keys ||
    typeof keys.p256dh !== "string" ||
    typeof keys.auth !== "string" ||
    !/^[\w-]+={0,2}$/.test(keys.p256dh) ||
    !/^[\w-]+={0,2}$/.test(keys.auth) ||
    Buffer.from(keys.p256dh, "base64url").length !== 65 ||
    Buffer.from(keys.p256dh, "base64url")[0] !== 4 ||
    Buffer.from(keys.auth, "base64url").length !== 16
  )
    throw new Error("Invalid push encryption keys");
  return {
    endpoint: endpoint.toString(),
    keys: { p256dh: keys.p256dh, auth: keys.auth },
  };
}
