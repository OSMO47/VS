import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data/profile";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?redirect_to=/admin");
  if (!profile.is_admin) redirect("/books");

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Admin</h1>
        <Link
          href="/books"
          className="text-sm text-zinc-500 transition hover:text-(--foreground) dark:text-zinc-400"
        >
          ← Back to store
        </Link>
      </div>
      <nav className="mt-6 flex gap-6 border-b border-zinc-100 text-sm font-medium dark:border-zinc-800">
        <Link
          href="/admin/books"
          className="border-b-2 border-transparent pb-3 text-zinc-500 transition hover:text-(--foreground) dark:text-zinc-400"
        >
          Books
        </Link>
        <Link
          href="/admin/categories"
          className="border-b-2 border-transparent pb-3 text-zinc-500 transition hover:text-(--foreground) dark:text-zinc-400"
        >
          Categories
        </Link>
      </nav>
      <div className="mt-8">{children}</div>
    </div>
  );
}
