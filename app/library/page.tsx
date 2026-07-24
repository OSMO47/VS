import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserLibrary } from "@/lib/data/purchases";

export default async function LibraryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // proxy.ts already redirects unauthenticated requests away from /library.
  if (!user) return null;

  const purchases = await getUserLibrary(user.id);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-2xl font-semibold">My Library</h1>

      {purchases.length === 0 ? (
        <p className="mt-4 text-sm text-gray-600">
          You haven&apos;t bought any books yet.{" "}
          <Link href="/books" className="underline">
            Browse books
          </Link>
          .
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
          {purchases.map((purchase) => (
            <Link
              key={purchase.id}
              href={`/read/${purchase.book.id}`}
              className="group"
            >
              <div className="aspect-2/3 overflow-hidden rounded-lg bg-gray-100">
                {purchase.book.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={purchase.book.cover_url}
                    alt={purchase.book.title}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">
                    No cover
                  </div>
                )}
              </div>
              <p className="mt-2 text-sm font-medium">{purchase.book.title}</p>
              <p className="text-xs text-gray-500">{purchase.book.author}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
