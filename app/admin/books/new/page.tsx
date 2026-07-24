import { getCategories } from "@/lib/data/categories";
import BookForm from "@/components/admin/BookForm";

export default async function NewBookPage() {
  const categories = await getCategories();

  return (
    <div>
      <h2 className="text-lg font-semibold">Add a new book</h2>
      <div className="mt-6">
        <BookForm categories={categories} />
      </div>
    </div>
  );
}
