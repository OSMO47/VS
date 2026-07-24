import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserLibrary } from "@/lib/data/purchases";
import { colorForKey } from "@/lib/ui/category-colors";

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
      <h1 className="text-3xl font-extrabold tracking-tight">My Library</h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Books you own, ready to read anytime.
      </p>

      {purchases.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-200 py-20 text-center dark:border-zinc-800">
          <span className="text-5xl">🗂️</span>
          <p className="mt-4 text-sm font-medium text-zinc-600 dark:text-zinc-300">
            You haven&apos;t bought any books yet.
          </p>
          <Link
            href="/books"
            className="mt-4 rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-4 py-2 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg"
          >
            Browse books
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 md:grid-cols-4">
          {purchases.map((purchase) => {
            const color = colorForKey(purchase.book.id);
            return (
              <Link
                key={purchase.id}
                href={`/read/${purchase.book.id}`}
                className="group"
              >
                <div
                  className={`aspect-2/3 overflow-hidden rounded-2xl bg-gradient-to-br ${color.from} ${color.to} shadow-lg ${color.glow} ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-2 group-hover:scale-[1.02] group-hover:shadow-2xl dark:ring-white/10`}
                >
                  {purchase.book.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={purchase.book.cover_url}
                      alt={purchase.book.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl">
                      📕
                    </div>
                  )}
                </div>
                <p className="mt-3 truncate text-sm font-semibold">
                  {purchase.book.title}
                </p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {purchase.book.author}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
