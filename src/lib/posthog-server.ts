import { PostHog } from "posthog-node"

let posthogServer: PostHog | null = null
let warned = false

export function getPostHogServer(): PostHog | null {
  if (posthogServer) return posthogServer

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  if (!token) {
    if (!warned && process.env.NODE_ENV !== "production") {
      warned = true
      console.warn("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured")
    }
    return null
  }

  posthogServer = new PostHog(token, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
    // Uncaught exceptions and unhandled rejections, Node.js runtime only
    enableExceptionAutocapture: process.env.NEXT_RUNTIME === "nodejs",
  })
  return posthogServer
}
