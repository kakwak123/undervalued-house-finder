import { useState } from "react";
import Icon from "./Icon";

type TriggerKey = "scrape" | "ingest" | "valuation" | "reset";

interface TriggerState {
  scrape: boolean;
  ingest: boolean;
  valuation: boolean;
  reset: boolean;
}

async function callEndpoint(path: string): Promise<void> {
  const res = await fetch(path, { method: "POST" });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
}

function RunIcon({ busy }: { busy: boolean }) {
  return busy ? (
    <Icon name="spinner" className="motion-safe:animate-spin" />
  ) : (
    <Icon name="play" />
  );
}

export default function TriggerPanel() {
  const [loading, setLoading] = useState<TriggerState>({
    scrape: false,
    ingest: false,
    valuation: false,
    reset: false,
  });
  const [lastError, setLastError] = useState<string | null>(null);

  async function trigger(key: TriggerKey, path: string) {
    setLoading((prev) => ({ ...prev, [key]: true }));
    setLastError(null);
    try {
      await callEndpoint(path);
    } catch (err) {
      setLastError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }));
    }
  }

  return (
    <section
      aria-label="Manual triggers"
      className="flex flex-col gap-3 border-b border-line bg-surface px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center lg:px-6"
    >
      {/* The three pipeline stages, in the order they run. */}
      <div className="flex flex-col gap-px overflow-hidden rounded-md sm:flex-row">
        <button
          disabled={loading.scrape}
          aria-busy={loading.scrape}
          onClick={() => trigger("scrape", "/api/scrape")}
          className="run-btn"
        >
          <RunIcon busy={loading.scrape} />
          Run Scraper Now
        </button>

        <button
          disabled={loading.ingest}
          aria-busy={loading.ingest}
          onClick={() => trigger("ingest", "/api/ingest")}
          className="run-btn"
        >
          <RunIcon busy={loading.ingest} />
          Run Ingestion Now
        </button>

        <button
          disabled={loading.valuation}
          aria-busy={loading.valuation}
          onClick={() => trigger("valuation", "/api/valuation")}
          className="run-btn"
        >
          <RunIcon busy={loading.valuation} />
          Run Valuation Now
        </button>
      </div>

      <button
        disabled={loading.reset}
        aria-busy={loading.reset}
        onClick={() => trigger("reset", "/api/reset-events")}
        className="inline-flex min-h-[2.5rem] items-center justify-center gap-2 rounded-md border border-faint px-4 text-base font-medium text-ink transition-colors hover:bg-sunken active:bg-line disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent"
      >
        <Icon
          name={loading.reset ? "spinner" : "reset"}
          className={loading.reset ? "motion-safe:animate-spin" : ""}
        />
        Reset Events
      </button>

      {lastError && (
        <p role="alert" className="text-sm font-medium text-over">
          Request failed: {lastError}. Check that the backend is running.
        </p>
      )}
    </section>
  );
}
