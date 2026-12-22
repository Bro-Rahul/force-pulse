import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { BASE_URL } from "@/repository/baseUrl";

/** Passes a backend file on to the browser, which can't send the backend's token itself. Server only. */
export async function downloadFromBackend(path: string): Promise<Response> {
  const token = (await getServerSession(options))?.user?.token;
  if (!token) return new Response("Sign in to download this file.", { status: 401 });
  let file: Response;
  try {
    file = await fetch(`${BASE_URL}${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  } catch {
    return new Response("Can't reach the server. Try again in a moment.", { status: 502 });
  }
  if (!file.ok) return new Response("This file isn't available.", { status: file.status });
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const name of ["content-type", "content-disposition"]) {
    const value = file.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(file.body, { headers });
}
