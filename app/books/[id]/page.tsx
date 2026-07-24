import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublishedBookById } from "@/lib/data/books";
import { hasCompletedPurchase } from "@/lib/data/purchases";
import { createClient } from "@/lib/supabase/server";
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

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex flex-col gap-8 sm:flex-row">
        <div className="aspect-2/3 w-48 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {book.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.cover_url}
              alt={book.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-gray-400">
              No cover
            </div>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{book.title}</h1>
          <p className="mt-1 text-gray-600">{book.author}</p>
          {book.category && (
            <Link
              href={`/books?category=${book.category.slug}`}
              className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200"
            >
              {book.category.name}
            </Link>
          )}
          {book.description && (
            <p className="mt-4 whitespace-pre-line text-gray-800">
              {book.description}
            </p>
          )}
          <p className="mt-6 text-xl font-semibold">
            ${Number(book.price).toFixed(2)}
          </p>
          <div className="mt-6">
            {owned ? (
              <Link
                href={`/read/${book.id}`}
                className="rounded-md bg-black px-4 py-2 text-sm text-white"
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
