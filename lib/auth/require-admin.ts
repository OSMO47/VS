import "server-only";
import { getCurrentProfile } from "@/lib/data/profile";

// Every Server Action is reachable via a direct POST, not just through the
// admin UI, so each mutating action calls this itself rather than relying
// on the /admin layout's render-time redirect.
export async function requireAdmin() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Unauthorized");
  return profile;
}
