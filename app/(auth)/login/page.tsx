import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_to?: string; error?: string }>;
}) {
  const { redirect_to, error } = await searchParams;

  return (
    <div className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-semibold">Login</h1>
      {error && (
        <p className="mt-2 text-sm text-red-600">
          Something went wrong signing you in. Please try again.
        </p>
      )}
      <LoginForm redirectTo={redirect_to ?? "/books"} />
    </div>
  );
}
