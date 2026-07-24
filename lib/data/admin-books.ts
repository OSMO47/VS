import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface AdminBook {
  id: string;
  title: string;
  author: string;
  description: string | null;
  cover_url: string | null;
  file_path: string;
  price: number;
  category_id: string | null;
  is_published: boolean;
  created_at: string;
  category: { name: string; slug: string } | null;
}

const ADMIN_BOOK_COLUMNS =
  "id, title, author, description, cover_url, file_path, price, category_id, is_published, created_at, category:categories(name, slug)";

// Unpublished books are invisible to the public RLS select policy, so admin
// listings go through the service-role client instead of the user's session.
export async function getAllBooksForAdmin(): Promise<AdminBook[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("books")
    .select(ADMIN_BOOK_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as AdminBook[];
}

export async function getBookForAdmin(id: string): Promise<AdminBook | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("books")
    .select(ADMIN_BOOK_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as unknown as AdminBook | null;
}
