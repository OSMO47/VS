import Link from "next/link";
import { getCurrentProfile } from "@/lib/data/profile";
import SignOutButton from "@/components/SignOutButton";

export default async function Navbar() {
  const profile = await getCurrentProfile();

  return (
    <nav className="sticky top-0 z-10 border-b border-black/5 bg-(--background)/80 backdrop-blur-md dark:border-white/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-(--accent) to-(--accent-2) text-base shadow-md shadow-(--accent)/30 transition group-hover:scale-105">
            📚
          </span>
          <span className="bg-gradient-to-r from-(--foreground) to-(--foreground)/70 bg-clip-text">
            Ebook Store
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium">
          <Link href="/books" className="text-zinc-600 transition hover:text-(--foreground) dark:text-zinc-400">
            Books
          </Link>
          {profile ? (
            <>
              <Link
                href="/library"
                className="text-zinc-600 transition hover:text-(--foreground) dark:text-zinc-400"
              >
                My Library
              </Link>
              {profile.is_admin && (
                <Link
                  href="/admin"
                  className="text-zinc-600 transition hover:text-(--foreground) dark:text-zinc-400"
                >
                  Admin
                </Link>
              )}
              <SignOutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-zinc-600 transition hover:text-(--foreground) dark:text-zinc-400"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-(--accent) to-(--accent-2) px-4 py-1.5 text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
