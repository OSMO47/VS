import Link from "next/link";
import { getPublishedBooks } from "@/lib/data/books";
import { getCategories } from "@/lib/data/categories";

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: categorySlug } = await searchParams;
  const categories = await getCategories();
  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;

  const books = await getPublishedBooks(activeCategory?.id);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-2xl font-semibold">Books</h1>

      {categories.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/books"
            className={`rounded-full px-3 py-1 text-sm ${
              !activeCategory
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/books?category=${cat.slug}`}
              className={`rounded-full px-3 py-1 text-sm ${
                activeCategory?.id === cat.id
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      {books.length === 0 ? (
        <p className="mt-6 text-sm text-gray-600">
          {activeCategory
            ? "No books in this category yet."
            : "No books published yet."}
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
          {books.map((book) => (
            <Link key={book.id} href={`/books/${book.id}`} className="group">
              <div className="aspect-2/3 overflow-hidden rounded-lg bg-gray-100">
                {book.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">
                    No cover
                  </div>
                )}
              </div>
              <p className="mt-2 text-sm font-medium">{book.title}</p>
              <p className="text-xs text-gray-500">{book.author}</p>
              <p className="mt-1 text-sm font-semibold">
                ${Number(book.price).toFixed(2)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
