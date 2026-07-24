import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublishedBookById } from "@/lib/data/books";
import { hasCompletedPurchase } from "@/lib/data/purchases";
import { createClient } from "@/lib/supabase/server";
import { colorForKey } from "@/lib/ui/category-colors";
import BuyButton from "@/components/BuyButton";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = await getPublishedBookById(id);
  if (!book) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const owned = user ? await hasCompletedPurchase(user.id, book.id) : false;
  const color = colorForKey(book.category_id ?? book.id);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex flex-col gap-10 sm:flex-row">
        <div
          className={`aspect-2/3 w-48 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${color.from} ${color.to} shadow-xl ${color.glow} ring-1 ring-black/5 dark:ring-white/10`}
        >
          {book.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.cover_url}
              alt={book.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl">📕</div>
          )}
        </div>
        <div className="flex-1">
          {book.category && (
            <Link
              href={`/books?category=${book.category.slug}`}
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold transition hover:scale-105 ${color.chip}`}
            >
              {book.category.name}
            </Link>
          )}
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {book.title}
          </h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">by {book.author}</p>
          {book.description && (
            <p className="mt-5 whitespace-pre-line leading-relaxed text-zinc-700 dark:text-zinc-300">
              {book.description}
            </p>
          )}
          <div className="mt-8 flex items-center gap-6 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            <p className="bg-gradient-to-r from-(--accent) to-(--accent-2) bg-clip-text text-2xl font-extrabold text-transparent">
              ${Number(book.price).toFixed(2)}
            </p>
            {owned ? (
              <Link
                href={`/read/${book.id}`}
                className="rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-5 py-2.5 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg"
              >
                Read now
              </Link>
            ) : (
              <BuyButton bookId={book.id} isLoggedIn={Boolean(user)} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
