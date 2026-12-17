import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

/** /profile has no page of its own: open the first section. */
export default function ProfilePage() {
  redirect(ROUTES.profile.personalDetail);
}
