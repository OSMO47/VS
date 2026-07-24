"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BuyButton({
  bookId,
  isLoggedIn,
}: {
  bookId: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (!isLoggedIn) {
      router.push(`/login?redirect_to=/books/${bookId}`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="rounded-lg bg-gradient-to-r from-(--accent) to-(--accent-2) px-5 py-2.5 text-sm font-semibold text-(--accent-foreground) shadow-md shadow-(--accent)/25 transition hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? "Redirecting..." : "Buy now"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
