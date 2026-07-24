import { notFound } from "next/navigation";
import { getBookForAdmin } from "@/lib/data/admin-books";
import { getCategories } from "@/lib/data/categories";
import BookForm from "@/components/admin/BookForm";

export default async function EditBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [book, categories] = await Promise.all([
    getBookForAdmin(id),
    getCategories(),
  ]);

  if (!book) notFound();

  return (
    <div>
      <h2 className="text-lg font-semibold">Edit book</h2>
      <div className="mt-6">
        <BookForm book={book} categories={categories} />
      </div>
    </div>
  );
}
