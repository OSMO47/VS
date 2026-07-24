"use client";

import { useActionState } from "react";
import { saveBook, type BookFormState } from "@/lib/actions/books";
import type { AdminBook } from "@/lib/data/admin-books";

const initialState: BookFormState = {};

const inputClass =
  "rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm outline-none transition focus:border-(--accent) focus:ring-2 focus:ring-(--accent)/20 dark:border-zinc-700";

export default function BookForm({
  book,
  categories,
}: {
  book?: AdminBook;
  categories: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(saveBook, initialState);

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      {book && <input type="hidden" name="id" value={book.id} />}

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Title
        <input
          type="text"
          name="title"
          required
          defaultValue={book?.title}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Author
        <input
          type="text"
          name="author"
          required
          defaultValue={book?.author}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Description
        <textarea
          name="description"
          rows={4}
          defaultValue={book?.description ?? ""}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Price (USD)
          <input
            type="number"
            name="price"
            step="0.01"
            min="0"
            required
            defaultValue={book?.price}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Category
          <select
            name="category_id"
            defaultValue={book?.category_id ?? ""}
            className={inputClass}
          >
            <option value="">None</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Cover image {book && <span className="font-normal text-zinc-400">(leave empty to keep current)</span>}
        <input type="file" name="cover" accept="image/*" className={inputClass} />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Ebook file (PDF/EPUB){" "}
        {book && <span className="font-normal text-zinc-400">(leave empty to keep current)</span>}
        <input type="file" name="file" accept=".pdf,.epub" className={inputClass} />
      </label>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={book?.is_published ?? false}
          className="h-4 w-4 rounded border-zinc-300 text-(--accent) focus:ring-(--accent)"
        />
        Published (visible in the store)
      </label>

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/50">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 self-start rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-5 py-2.5 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:hover:scale-100"
      >
        {pending ? "Saving..." : book ? "Save changes" : "Create book"}
      </button>
    </form>
  );
}
