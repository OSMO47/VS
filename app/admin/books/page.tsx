import Link from "next/link";
import { getAllBooksForAdmin } from "@/lib/data/admin-books";
import { deleteBook, togglePublish } from "@/lib/actions/books";
import ConfirmForm from "@/components/admin/ConfirmForm";

export default async function AdminBooksPage() {
  const books = await getAllBooksForAdmin();

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {books.length} book{books.length === 1 ? "" : "s"}
        </p>
        <Link
          href="/admin/books/new"
          className="rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-4 py-2 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg"
        >
          + Add book
        </Link>
      </div>

      {books.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 py-20 text-center dark:border-zinc-800">
          <span className="text-4xl">📚</span>
          <p className="mt-4 text-sm font-medium text-zinc-600 dark:text-zinc-300">
            No books yet.
          </p>
          <Link
            href="/admin/books/new"
            className="mt-4 rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-4 py-2 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg"
          >
            Add your first book
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-zinc-100 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Book</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {books.map((book) => (
                <tr key={book.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-800">
                        {book.cover_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={book.cover_url}
                            alt={book.title}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div>
                        <p className="font-medium">{book.title}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {book.author}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {book.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    ${Number(book.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <form action={togglePublish}>
                      <input type="hidden" name="id" value={book.id} />
                      <input
                        type="hidden"
                        name="next"
                        value={(!book.is_published).toString()}
                      />
                      <button
                        type="submit"
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                          book.is_published
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {book.is_published ? "Published" : "Draft"}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/admin/books/${book.id}`}
                        className="font-medium text-(--accent) hover:underline"
                      >
                        Edit
                      </Link>
                      <ConfirmForm
                        action={deleteBook}
                        confirmMessage={`Delete "${book.title}"? This cannot be undone.`}
                      >
                        <input type="hidden" name="id" value={book.id} />
                        <button
                          type="submit"
                          className="font-medium text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </ConfirmForm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
