import { createClient } from "@/lib/supabase/server";

export interface LibraryEntry {
  id: string;
  amount: number;
  created_at: string;
  book: {
    id: string;
    title: string;
    author: string;
    cover_url: string | null;
  };
}

export async function getUserLibrary(userId: string): Promise<LibraryEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("purchases")
    .select("id, amount, created_at, book:books(id, title, author, cover_url)")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  if (error) throw error;
  // The hand-written Database type doesn't model relationships, so the
  // embedded `book:books(...)` shape has to be asserted explicitly.
  return (data ?? []) as unknown as LibraryEntry[];
}

export async function hasCompletedPurchase(userId: string, bookId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("purchases")
    .select("id")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .eq("status", "completed")
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}
