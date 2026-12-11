import { SeverityNumber, type Logger } from "@opentelemetry/api-logs"
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"
import { resourceFromAttributes } from "@opentelemetry/resources"
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs"
import { after } from "next/server"

// Dedicated PostHog logs exporter. Only lines emitted through emitPostHogLog() are sent to PostHog;
// the app's existing log() / console output is not routed here.

type Level = "info" | "warn" | "error"
type Attributes = Record<string, string | number | boolean | undefined>

const SEVERITY: Record<Level, SeverityNumber> = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
}

let provider: LoggerProvider | null = null
let logger: Logger | null = null
let warned = false

function getPostHogLogger(): Logger | null {
  if (logger) return logger

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, "")
  if (!token || !host) {
    if (!warned && process.env.NODE_ENV !== "production") {
      warned = true
      const missing = !token ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST"
      console.warn(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`)
    }
    return null
  }

  // The logger comes from the provider we construct, not from the global logs API.
  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "freshman-playbook" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  })
  logger = provider.getLogger("freshman-playbook-posthog")
  return logger
}

// Emits one log line to PostHog Logs. Never throws and never waits on delivery.
// Delivery is flushed after the response is sent, via after().
export function emitPostHogLog(level: Level, body: string, attributes: Attributes = {}) {
  try {
    const l = getPostHogLogger()
    if (!l) return
    l.emit({ body, severityNumber: SEVERITY[level], severityText: level.toUpperCase(), attributes })
    const p = provider
    if (p) {
      try {
        after(async () => {
          await p.forceFlush().catch(() => {})
        })
      } catch {
        // Outside a request scope: the batch processor sends on its own schedule.
      }
    }
  } catch {
    // Logging must never break the app
  }
}
