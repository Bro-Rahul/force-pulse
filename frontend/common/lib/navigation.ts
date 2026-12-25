/**
 * Whether a nav link is the current page. Section links (`/#sports`) never count, since the hash
 * isn't known on the server; a link counts for its own path and, unless it is `/`, the paths below it.
 */
export function isActiveLink(href: string, pathname: string): boolean {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
}
