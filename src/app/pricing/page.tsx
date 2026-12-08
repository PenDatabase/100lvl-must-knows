import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getCurrentUser, startCheckout } from "@/app/actions";
import SiteNavbar from "@/components/SiteNavbar";

export const dynamic = "force-dynamic";

export default async function Pricing({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/signup?next=/pricing");

  const [payment] = await db.select({ id: payments.id })
    .from(payments)
    .where(and(
      eq(payments.userId, user.id),
      inArray(payments.status, ["succeeded", "completed"]),
    ))
    .limit(1);

  return (
    <>
      <SiteNavbar />
      <main className="wrap block pricing">
        <section className="price-card">
          {payment ? (
            <>
              <p className="kicker">Already unlocked</p>
              <h2>You&apos;ve already paid.</h2>
              <p>You have access to the complete playbook. Go learn the principles in the blog and start applying them.</p>
              <Link className="btn" href="/blog">Go to the blog</Link>
            </>
          ) : (
            <>
              <p className="kicker">Full playbook</p>
              <h2>Unlock every chapter</h2>
              <p className="price">Pay once</p>
              <p>Get immediate access to all the chapters after the free introduction.</p>
              <form action={startCheckout} className="payment-form">
                <input type="hidden" name="email" value={user.email} />
                <button className="btn" type="submit">Pay ₦2,000</button>
              </form>
              {resolvedSearchParams.error && (
                <p className="err">
                  {resolvedSearchParams.error === "email"
                    ? "Enter a valid email address."
                    : resolvedSearchParams.error === "payment-not-configured"
                      ? "Payment is not configured yet."
                      : "Unable to start checkout. Please try again."}
                </p>
              )}
            </>
          )}
        </section>
      </main>
    </>
  );
}
