import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_to?: string; error?: string }>;
}) {
  const { redirect_to, error } = await searchParams;

  return (
    <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-100 bg-white p-8 shadow-xl shadow-(--accent)/10 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-(--accent) to-(--accent-2) text-lg shadow-md shadow-(--accent)/30">
          👋
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Log in to access your library.
        </p>
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/50">
            Something went wrong signing you in. Please try again.
          </p>
        )}
        <LoginForm redirectTo={redirect_to ?? "/books"} />
      </div>
    </div>
  );
}
