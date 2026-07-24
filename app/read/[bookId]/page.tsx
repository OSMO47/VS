import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasCompletedPurchase } from "@/lib/data/purchases";

// Reader entitlement check + signed URL mint. This page never renders —
// it either redirects to a short-lived Supabase Storage signed URL or 404s.
export default async function ReadPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const { bookId } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // proxy.ts already redirects unauthenticated requests away from /read/*.
  if (!user) redirect(`/login?redirect_to=/read/${bookId}`);

  const owned = await hasCompletedPurchase(user.id, bookId);
  if (!owned) notFound();

  // Service-role lookup: a purchased book must stay readable even if it
  // was later unpublished, which the public RLS select policy wouldn't allow.
  const admin = createAdminClient();
  const { data: book } = await admin
    .from("books")
    .select("file_path")
    .eq("id", bookId)
    .maybeSingle();

  if (!book) notFound();

  const { data: signed, error } = await admin.storage
    .from("book-files")
    .createSignedUrl(book.file_path, 60);

  if (error || !signed?.signedUrl) notFound();

  redirect(signed.signedUrl);
}
