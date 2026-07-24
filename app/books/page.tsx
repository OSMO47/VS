import Link from "next/link";
import { getPublishedBooks } from "@/lib/data/books";
import { getCategories } from "@/lib/data/categories";
import { colorForKey } from "@/lib/ui/category-colors";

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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-(--accent) via-(--accent) to-(--accent-2) px-8 py-12 shadow-xl shadow-(--accent)/20 sm:px-12">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-black/10 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-widest text-white/70">
            {activeCategory ? activeCategory.name : "The library"}
          </p>
          <h1 className="mt-2 max-w-lg text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Stories worth
            <br />
            staying up for.
          </h1>
          <p className="mt-4 max-w-md text-white/80">
            Handpicked ebooks, ready to read the moment you buy them.
          </p>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/books"
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition hover:scale-105 ${
              !activeCategory
                ? "bg-(--foreground) text-(--background)"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => {
            const color = colorForKey(cat.id);
            const isActive = activeCategory?.id === cat.id;
            return (
              <Link
                key={cat.id}
                href={`/books?category=${cat.slug}`}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition hover:scale-105 ${
                  isActive ? color.activeChip : color.chip
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      )}

      {books.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-200 py-20 text-center dark:border-zinc-800">
          <span className="text-5xl">📖</span>
          <p className="mt-4 text-sm font-medium text-zinc-600 dark:text-zinc-300">
            {activeCategory
              ? "No books in this category yet."
              : "No books published yet."}
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Check back soon — new titles are on the way.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 md:grid-cols-4">
          {books.map((book) => {
            const color = colorForKey(book.category_id ?? book.id);
            return (
              <Link key={book.id} href={`/books/${book.id}`} className="group">
                <div
                  className={`relative aspect-2/3 overflow-hidden rounded-2xl bg-gradient-to-br ${color.from} ${color.to} shadow-lg ${color.glow} ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-2 group-hover:scale-[1.02] group-hover:shadow-2xl dark:ring-white/10`}
                >
                  {book.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl">
                      📕
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-8 opacity-0 transition group-hover:opacity-100">
                    <p className="text-xs font-semibold text-white">
                      ${Number(book.price).toFixed(2)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 truncate text-sm font-semibold">{book.title}</p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {book.author}
                </p>
                <p className="mt-1 text-sm font-bold text-(--accent)">
                  ${Number(book.price).toFixed(2)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
