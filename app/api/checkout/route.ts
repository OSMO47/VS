import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { stripe } from "@/lib/stripe/client";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const bookId = body?.bookId;

  if (!bookId || typeof bookId !== "string") {
    return NextResponse.json({ error: "bookId is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: book } = await supabase
    .from("books")
    .select("id, title, price")
    .eq("id", bookId)
    .eq("is_published", true)
    .maybeSingle();

  if (!book) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }

  const { data: existing } = await supabase
    .from("purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("book_id", book.id)
    .eq("status", "completed")
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "You already own this book" }, { status: 409 });
  }

  // Insert through the user-scoped client so the RLS insert policy
  // (auth.uid() = user_id and status = 'pending') is actually exercised.
  const { data: purchase, error: purchaseError } = await supabase
    .from("purchases")
    .insert({ user_id: user.id, book_id: book.id, amount: book.price })
    .select("id")
    .single();

  if (purchaseError || !purchase) {
    return NextResponse.json({ error: "Could not start checkout" }, { status: 500 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    client_reference_id: purchase.id,
    customer_email: user.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(Number(book.price) * 100),
          product_data: { name: book.title },
        },
      },
    ],
    metadata: { purchaseId: purchase.id, bookId: book.id, userId: user.id },
    success_url: `${siteUrl}/library?success=1`,
    cancel_url: `${siteUrl}/books/${book.id}?canceled=1`,
  });

  // Regular users have no update policy on purchases, so the service-role
  // client is required here. The webhook (also service-role) is the only
  // other writer, and it only ever moves status forward from 'pending'.
  const admin = createAdminClient();
  await admin
    .from("purchases")
    .update({ stripe_session_id: session.id })
    .eq("id", purchase.id);

  return NextResponse.json({ url: session.url });
}
