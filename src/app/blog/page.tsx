import Link from "next/link";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { payments, posts } from "@/db/schema";
import { getCurrentUser } from "@/app/actions";
import SiteNavbar from "@/components/SiteNavbar";

export const dynamic = "force-dynamic";

export default async function Blog({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const all = await db.select().from(posts).orderBy(asc(posts.position));
  const user = await getCurrentUser();
  let hasAccess = false;
  if (user) {
    const [payment] = await db.select({ id: payments.id })
      .from(payments)
      .where(and(
        eq(payments.userId, user.id),
        inArray(payments.status, ["succeeded", "completed"]),
      ))
      .limit(1);
    hasAccess = Boolean(payment);
  }
  return (
    <main className="wrap block">
      <SiteNavbar />
      {resolvedSearchParams.welcome && <p className="notice">You’re in. Start at chapter 1.</p>}
      <h1 className="h-sm chapters-heading">All chapters</h1>
      <ol className="chapters">
        {all.map((p) => {
          const isLocked = p.position > 3 && !hasAccess;
          const entry = (
            <>
              <span className="num">{p.position}</span>
              <span><b>{p.title}</b></span>
              {isLocked && (
                <span className="lock-icon" role="img" aria-label="Locked chapter">
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
                    <rect x="3" y="7" width="10" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              )}
              {!hasAccess && <span className="tag">{isLocked ? "Locked" : "Free"}</span>}
            </>
          );
          return (
            <li
              key={p.id}
              className={`${isLocked ? "locked" : ""}${p.title.toLowerCase().includes("guest writer") ? " guest-writer" : ""}`}
            >
              {isLocked ? <a>{entry}</a> : <Link href={`/blog/${p.slug}`}>{entry}</Link>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
