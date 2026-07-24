"use client";

import { useActionState } from "react";
import { createCategory, type CategoryFormState } from "@/lib/actions/categories";

const initialState: CategoryFormState = {};

export default function NewCategoryForm() {
  const [state, formAction, pending] = useActionState(createCategory, initialState);

  return (
    <form action={formAction} className="mt-6 flex items-start gap-3">
      <div className="flex-1">
        <input
          type="text"
          name="name"
          placeholder="New category name"
          required
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm outline-none transition focus:border-(--accent) focus:ring-2 focus:ring-(--accent)/20 dark:border-zinc-700"
        />
        {state?.error && <p className="mt-1.5 text-sm text-red-600">{state.error}</p>}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-4 py-2 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:hover:scale-100"
      >
        {pending ? "Adding..." : "Add"}
      </button>
    </form>
  );
}
