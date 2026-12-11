/**
 * Read the `exp` claim of a JWT, in ms. Does not verify the signature: use it
 * only to know when to drop a token we already trust. Returns undefined if the
 * token can't be read.
 */
export function getJwtExpiry(token: string): number | undefined {
  try {
    const payload = token.split(".")[1];
    if (!payload) return undefined;
    const json = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: unknown };
    return typeof json.exp === "number" ? json.exp * 1000 : undefined;
  } catch {
    return undefined;
  }
}
