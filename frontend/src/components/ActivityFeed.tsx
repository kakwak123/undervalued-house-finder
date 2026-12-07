import { useEffect, useRef, useState } from "react";
import type { ActivityEvent, EventCategory } from "../types";
import Icon from "./Icon";

const CATEGORY_LABEL: Record<EventCategory, string> = {
  SCRAPING: "Scrape",
  INGESTING: "Ingest",
  VALUATION: "Valuation",
  EVENT: "Event",
  DB_WRITE: "DB write",
  RETRY: "Retry",
  ERROR: "Error",
  SYSTEM: "System",
};

// Colour is reserved for the rows that need a second look.
const CATEGORY_TONE: Partial<Record<EventCategory, string>> = {
  EVENT: "text-signal font-medium",
  RETRY: "text-signal font-medium",
  ERROR: "text-over font-medium",
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("en-AU", { hour12: false });
  } catch {
    return iso;
  }
}

function formatAud(value: number): string {
  return `$${Math.round(value).toLocaleString("en-AU")}`;
}

interface ValuationSummary {
  title: string;
  listed: number;
  estimated: number;
  score: number;
  classification: string;
}

/** Read a VALUATION event's detail; null when it is not a scored listing. */
function readValuation(event: ActivityEvent): ValuationSummary | null {
  if (event.category !== "VALUATION" || !event.detail) return null;
  const d = event.detail;
  const listed = Number(d["listed_price"]);
  const estimated = Number(d["estimated_price"]);
  const score = Number(d["undervalue_score"]);
  if (
    d["listed_price"] == null ||
    d["estimated_price"] == null ||
    d["undervalue_score"] == null ||
    ![listed, estimated, score].every(Number.isFinite)
  ) {
    return null;
  }
  const beds = d["bedrooms"] != null ? `${String(d["bedrooms"])}-bed` : "";
  const type = d["property_type"] != null ? String(d["property_type"]) : "";
  const suburb = d["suburb"] != null ? String(d["suburb"]) : "";
  const kind = `${beds} ${type}`.trim();
  const title = [suburb, kind].filter(Boolean).join(", ");
  return {
    title: title || event.message,
    listed,
    estimated,
    score,
    classification: String(d["classification"] ?? "").replace(/_/g, " "),
  };
}

/** Same thresholds as models/valuation: 20 / 10 / -10. */
function gapTone(score: number): { text: string; bar: string } {
  if (score >= 20) return { text: "text-brand font-semibold", bar: "bg-brand" };
  if (score >= 10) return { text: "text-brand font-medium", bar: "bg-brand" };
  if (score >= -10) return { text: "text-ink", bar: "bg-faint" };
  return { text: "text-over font-medium", bar: "bg-over" };
}

const GAP_SCALE = 40; // percent at which the bar is full

function GapBar({ score, barClass }: { score: number; barClass: string }) {
  const width = (Math.min(Math.abs(score), GAP_SCALE) / GAP_SCALE) * 50;
  return (
    <span
      className="relative hidden h-2 w-20 shrink-0 bg-sunken group-hover:bg-line sm:block"
      aria-hidden="true"
    >
      <span
        className={`absolute inset-y-0 ${barClass}`}
        style={
          score >= 0
            ? { left: "50%", width: `${width}%` }
            : { right: "50%", width: `${width}%` }
        }
      />
      <span className="absolute inset-y-[-3px] left-1/2 w-px bg-ink" />
    </span>
  );
}

function ValuationBody({ v }: { v: ValuationSummary }) {
  const tone = gapTone(v.score);
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-x-4 gap-y-1 md:flex-row md:items-baseline">
      <span className="min-w-0 flex-1">
        <span className="font-medium text-ink">{v.title}</span>
        {v.classification && (
          <span className={`ml-2 ${tone.text} font-normal`}>
            {v.classification}
          </span>
        )}
      </span>
      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 md:flex-nowrap md:gap-x-4">
        <span className="md:w-24 md:text-right">
          <span className="mr-1.5 text-xs text-muted md:sr-only">Listed</span>
          {formatAud(v.listed)}
        </span>
        <span className="md:w-24 md:text-right">
          <span className="mr-1.5 text-xs text-muted md:sr-only">Est.</span>
          {formatAud(v.estimated)}
        </span>
        <span className="ml-auto flex items-center gap-2 md:ml-0 md:w-40 md:justify-end">
          <span className="sr-only">Gap to estimate</span>
          <GapBar score={v.score} barClass={tone.bar} />
          <span className={`w-14 text-right ${tone.text}`}>
            {v.score > 0 ? "+" : v.score < 0 ? "−" : ""}
            {Math.abs(v.score).toFixed(1)}%
          </span>
        </span>
      </span>
    </span>
  );
}

interface FeedLineProps {
  event: ActivityEvent;
}

function FeedLine({ event }: FeedLineProps) {
  const [expanded, setExpanded] = useState(false);
  const valuation = readValuation(event);
  const tone = CATEGORY_TONE[event.category] ?? "text-muted";
  const quiet = event.category === "SYSTEM" || event.category === "DB_WRITE";

  const line = (
    <>
      <span className="flex shrink-0 items-baseline gap-3 md:contents">
        <time className="w-16 shrink-0 text-muted" dateTime={event.timestamp}>
          {formatTime(event.timestamp)}
        </time>
        <span className={`w-20 shrink-0 ${tone}`}>
          {CATEGORY_LABEL[event.category] ?? event.category}
        </span>
      </span>
      {valuation ? (
        <ValuationBody v={valuation} />
      ) : (
        <span
          className={`min-w-0 flex-1 break-words ${
            event.category === "ERROR"
              ? "text-over"
              : quiet
                ? "text-muted"
                : "text-ink"
          }`}
        >
          {event.message}
        </span>
      )}
      <span className="absolute right-4 top-2.5 md:static md:w-4 md:self-center">
        {event.detail && (
          <Icon
            name="chevron"
            className={`text-faint transition-transform group-hover:text-ink ${expanded ? "rotate-180 text-ink" : ""}`}
          />
        )}
      </span>
    </>
  );

  const lineClass =
    "relative flex w-full flex-col gap-x-3 gap-y-1 px-4 py-2 pr-10 text-left text-sm md:flex-row md:items-baseline md:pr-4";

  return (
    <li
      className={`border-b border-line ${
        event.category === "ERROR" ? "bg-over-tint" : ""
      }`}
    >
      {event.detail ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
          title={expanded ? "Hide detail" : "Show detail"}
          className={`${lineClass} group hover:bg-sunken focus-visible:-outline-offset-2 active:bg-line`}
        >
          {line}
        </button>
      ) : (
        <div className={lineClass}>{line}</div>
      )}
      {expanded && event.detail && (
        <pre className="mx-4 mb-3 overflow-x-auto rounded border border-line bg-sunken p-3 font-mono text-xs leading-5 text-ink md:ml-[11.5rem]">
          {JSON.stringify(event.detail, null, 2)}
        </pre>
      )}
    </li>
  );
}

interface ActivityFeedProps {
  onEvent: (event: ActivityEvent) => void;
}

export default function ActivityFeed({ onEvent }: ActivityFeedProps) {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    function connect() {
      const protocol = window.location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(
        `${protocol}://${window.location.host}/ws/activity`,
      );
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);

      ws.onmessage = (msg: MessageEvent<string>) => {
        try {
          const event: ActivityEvent = JSON.parse(msg.data);
          setEvents((prev) => [...prev, event]);
          onEventRef.current(event);
        } catch {
          // Ignore malformed messages.
        }
      };

      ws.onclose = () => {
        setConnected(false);
        // Reconnect after 3 seconds.
        setTimeout(connect, 3000);
      };

      ws.onerror = () => ws.close();
    }

    connect();
    return () => wsRef.current?.close();
  }, []);

  // Auto-scroll to bottom on new messages. Scrolls the feed's own scroller so
  // the page itself stays put when the panels are stacked on a small screen.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [events]);

  // The price columns are only labelled once a scored listing is on screen.
  const hasValuation = events.some((e) => readValuation(e) !== null);

  return (
    <section aria-labelledby="feed-title" className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h2 id="feed-title" className="panel-title">
          Activity
        </h2>
        <span
          role="status"
          className={`inline-flex items-center gap-1.5 text-sm font-medium ${
            connected ? "text-brand" : "text-signal"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-brand" : "bg-signal-dot motion-safe:animate-pulse"
            }`}
          />
          {connected ? "Live" : "Reconnecting…"}
        </span>
      </div>

      <div
        ref={scrollerRef}
        className="flex-1 overflow-y-auto border-t border-line"
      >
        {/* Column guide for the scored-listing rows (desktop only). */}
        <div
          aria-hidden="true"
          className="sticky top-0 z-10 hidden gap-3 border-b border-line bg-paper px-4 py-2 text-xs font-medium text-muted md:flex"
        >
          <span className="w-16 shrink-0">Time</span>
          <span className="w-20 shrink-0">Stage</span>
          <span className="flex-1">What happened</span>
          {hasValuation && (
            <>
              <span className="ml-1 w-24 text-right">Listed</span>
              <span className="ml-1 w-24 text-right">Estimate</span>
              {/* Starts at the left edge of the gap bar below it. */}
              <span className="ml-1 w-40 pl-4">Gap to estimate</span>
            </>
          )}
          <span className="w-4" />
        </div>

        {events.length === 0 ? (
          <p className="max-w-prose px-4 py-6 text-base text-muted">
            {connected
              ? "No activity yet. Run a stage above and its events will appear here as they happen."
              : "Waiting for the backend. Events will appear here once the connection is live."}
          </p>
        ) : (
          <ol>
            {events.map((e) => (
              <FeedLine key={e.id} event={e} />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
