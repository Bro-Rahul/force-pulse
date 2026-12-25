import toast from "react-hot-toast";

/** Copies a link, or other short text, and says so. */
export async function copyLink(text: string, copied = "Link copied.") {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(copied);
  } catch {
    // Browsers only allow this on https and localhost.
    toast.error("Couldn't copy it. Select the text and copy it by hand.");
  }
}
