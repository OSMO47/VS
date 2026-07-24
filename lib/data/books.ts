import { createClient } from "@/lib/supabase/server";

export async function getPublishedBooks(categoryId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("books")
    .select("id, title, author, cover_url, price, category_id")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export interface BookDetail {
  id: string;
  title: string;
  author: string;
  description: string | null;
  cover_url: string | null;
  price: number;
  category_id: string | null;
  category: { name: string; slug: string } | null;
}

export async function getPublishedBookById(
  id: string
): Promise<BookDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .select(
      "id, title, author, description, cover_url, price, category_id, category:categories(name, slug)"
    )
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw error;
  // The hand-written Database type doesn't model relationships precisely
  // enough to infer the embedded `category:categories(...)` shape.
  return data as unknown as BookDetail | null;
}
