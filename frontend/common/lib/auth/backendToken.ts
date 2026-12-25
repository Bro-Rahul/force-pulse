/**
 * True when the backend JWT is missing, unreadable or past its `exp`.
 * The backend token lasts 24h (`jwt.expiration`) but the NextAuth session lasts much longer, so a
 * session can outlive the token it carries; every backend call with it then fails as unauthenticated.
 * Only reads the payload (no signature check; the backend does that). Works in the proxy and on the server.
 */
export function isBackendTokenExpired(token: string | undefined, skewSeconds = 30): boolean {
    if (!token) return true;
    try {
        const payload = token.split(".")[1];
        if (!payload) return true;
        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payload.length / 4) * 4, "=");
        const { exp } = JSON.parse(atob(base64)) as { exp?: number };
        return typeof exp !== "number" || exp * 1000 <= Date.now() + skewSeconds * 1000;
    } catch {
        return true;
    }
}
