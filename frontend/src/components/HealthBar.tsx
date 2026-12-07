import { useEffect, useState } from "react";
import type { HealthState, ServiceStatus } from "../types";

const STATUS_DOT: Record<string, string> = {
  ok: "bg-brand",
  degraded: "bg-signal-dot",
  error: "bg-over",
  unknown: "border border-line-strong bg-transparent",
};

const STATUS_TEXT: Record<string, string> = {
  ok: "text-ink",
  degraded: "text-signal",
  error: "text-over",
  unknown: "text-muted",
};

function ServiceState({ service }: { service: ServiceStatus }) {
  const dot = STATUS_DOT[service.status] ?? STATUS_DOT["unknown"];
  const text = STATUS_TEXT[service.status] ?? STATUS_TEXT["unknown"];
  return (
    <div title={service.detail ?? undefined}>
      <dt className="text-xs capitalize text-muted">{service.name}</dt>
      <dd className={`flex items-center gap-1.5 font-medium ${text}`}>
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
        {service.status}
      </dd>
    </div>
  );
}

function countdown(isoString: string): string {
  const diff = new Date(isoString).getTime() - Date.now();
  if (diff <= 0) return "now";
  const totalMinutes = Math.floor(diff / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function HealthBar() {
  const [health, setHealth] = useState<HealthState | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    async function fetchHealth() {
      try {
        const res = await fetch("/api/health");
        if (res.ok) {
          const data: HealthState = await res.json();
          setHealth(data);
        }
      } catch {
        // Health endpoint unreachable — show nothing.
      }
    }
    void fetchHealth();
  }, []);

  // Re-render every 60s to keep the countdown fresh without re-fetching.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  // tick is consumed by the countdown display; suppress lint warning.
  void tick;

  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 border-b border-line bg-surface px-4 py-3 lg:px-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Undervalued House Finder
        </h1>
        <p className="text-sm text-muted">Pipeline monitor</p>
      </div>

      {health ? (
        <dl
          aria-label="System health"
          className="grid grid-cols-2 gap-x-8 gap-y-2 text-base sm:flex sm:gap-x-8"
        >
          <ServiceState service={health.scraper} />
          <ServiceState service={health.supabase} />
          <div>
            <dt className="text-xs text-muted">Scrapfly credits</dt>
            <dd className="font-medium">
              {health.scrapfly_credits.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Next run in</dt>
            <dd className="font-medium">
              {countdown(health.scheduler.next_run)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="text-sm text-muted" role="status">
          Connecting to backend…
        </p>
      )}
    </header>
  );
}
