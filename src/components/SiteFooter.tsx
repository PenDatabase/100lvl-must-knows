"use client";
import { useEffect } from "react";
import posthog from "posthog-js";
import { BRAND, NAME } from "@/site";

// Syncs the signed-in user with PostHog. posthog-js persists identity after the first identify call,
// so this only identifies when the current distinct id differs from the signed-in user's id.
export function PostHogIdentify({ userId, email }: { userId: string; email: string }) {
  useEffect(() => {
    if (!posthog.__loaded) return;
    if (posthog.get_distinct_id() === userId) return;
    posthog.identify(userId, { email });
  }, [userId, email]);
  return null;
}

// Wraps the logout form so the PostHog identity is cleared when the user logs out.
export function PostHogLogoutForm({ action, children }: { action: () => void | Promise<void>; children: React.ReactNode }) {
  return (
    <form action={action} onSubmit={() => { if (posthog.__loaded) posthog.reset(); }}>
      {children}
    </form>
  );
}

export default function SiteFooter() {
  return <footer><div className="wrap">{BRAND} by {NAME}</div></footer>;
}
