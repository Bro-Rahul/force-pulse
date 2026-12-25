import { headers } from "next/headers";

/** The address the site was opened with, for links people share. Server only. */
export async function siteOrigin() {
  const list = await headers();
  return `${list.get("x-forwarded-proto") ?? "http"}://${list.get("x-forwarded-host") ?? list.get("host")}`;
}
