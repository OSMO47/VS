"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/types/database";

type BookUpdate = Database["public"]["Tables"]["books"]["Update"];

export interface BookFormState {
  error?: string;
}

function slugifyFilename(name: string) {
  const lastDot = name.lastIndexOf(".");
  const base = lastDot > 0 ? name.slice(0, lastDot) : name;
  const ext = lastDot > 0 ? name.slice(lastDot) : "";
  return `${base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}${ext}`;
}

export async function saveBook(
  _prevState: BookFormState,
  formData: FormData
): Promise<BookFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim() || undefined;
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const categoryId = String(formData.get("category_id") ?? "").trim() || null;
  const isPublished = formData.get("is_published") === "on";
  const coverFile = formData.get("cover") as File | null;
  const bookFile = formData.get("file") as File | null;

  if (!title) return { error: "Title is required." };
  if (!author) return { error: "Author is required." };
  if (!Number.isFinite(price) || price < 0) {
    return { error: "Price must be a non-negative number." };
  }
  if (!id && (!bookFile || bookFile.size === 0)) {
    return { error: "An ebook file is required for a new book." };
  }

  const admin = createAdminClient();

  let coverUrl: string | undefined;
  if (coverFile && coverFile.size > 0) {
    const path = `${crypto.randomUUID()}-${slugifyFilename(coverFile.name)}`;
    const { error } = await admin.storage
      .from("book-covers")
      .upload(path, coverFile, { contentType: coverFile.type || undefined });
    if (error) return { error: `Cover upload failed: ${error.message}` };
    coverUrl = admin.storage.from("book-covers").getPublicUrl(path).data.publicUrl;
  }

  let filePath: string | undefined;
  if (bookFile && bookFile.size > 0) {
    const path = `${crypto.randomUUID()}-${slugifyFilename(bookFile.name)}`;
    const { error } = await admin.storage
      .from("book-files")
      .upload(path, bookFile, { contentType: bookFile.type || undefined });
    if (error) return { error: `File upload failed: ${error.message}` };
    filePath = path;
  }

  if (id) {
    const update: BookUpdate = {
      title,
      author,
      description: description || null,
      price,
      category_id: categoryId,
      is_published: isPublished,
    };
    if (coverUrl) update.cover_url = coverUrl;
    if (filePath) update.file_path = filePath;

    const { error } = await admin.from("books").update(update).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("books").insert({
      title,
      author,
      description: description || null,
      price,
      category_id: categoryId,
      is_published: isPublished,
      cover_url: coverUrl ?? null,
      file_path: filePath!,
    });
    if (error) return { error: error.message };
  }

  revalidatePath("/admin/books");
  revalidatePath("/books");
  if (id) revalidatePath(`/books/${id}`);
  redirect("/admin/books");
}

export async function deleteBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("id is required");

  const admin = createAdminClient();
  const { error } = await admin.from("books").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/books");
  revalidatePath("/books");
}

export async function togglePublish(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";
  if (!id) throw new Error("id is required");

  const admin = createAdminClient();
  const { error } = await admin
    .from("books")
    .update({ is_published: next })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/books");
  revalidatePath("/books");
}
