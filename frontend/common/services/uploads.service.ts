import { BASE_URL } from "@/common/repository/baseUrl";

/** Uploads are served by the backend under /media ("tournament/uuid.png" → "<api>/media/tournament/uuid.png"). */
export const uploadSrc = (path: string | null) => (path ? `${BASE_URL}/media/${path}` : undefined);
