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
              <h2>You&apos;ve already paid.</h2>
              <p>You have access to the complete playbook. Go learn the principles in the blog and start applying them.</p>
              <Link className="btn" href="/blog">Go to the blog</Link>
            </>
          ) : (
            <>
              <h2>Unlock every chapter</h2>
              <div className="price-intro">
                <p>I only want those willing to put these principles to work to pay.</p>
                <p className="price-try"><strong>Give it a try...</strong></p>
              </div>
              <div className="guarantee-card">
                <p className="guarantee-label">Let me add a guarantee</p>
                <p>
                  If after reading this blog, you feel it is rubbish and you want your money back,
                  then send me an email at{" "}
                  <a href="mailto:davideneasatochibueze@gmail.com">
                    davideneasatochibueze@gmail.com
                  </a>{" "}
                  and <strong>I'll refund you.</strong>
                </p>
                <p className="refund-window"><strong>This offer only counts a week after you pay.</strong></p>
                <p>And the 1st chapter immediately you pay is an extra detailed academic success series written by a guest writer who has gotten multiple 5.0s and only a single B even till now in his Final Year</p>
              </div>
              <p className="price-reassurance">
                <strong>There is no downside!</strong> Pay for it, and if it doesn't help you,
                I'll refund you!
              </p>
              <p>But I know you won't stay the same at all after reading!</p>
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
