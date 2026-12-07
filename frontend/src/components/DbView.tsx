import { useEffect, useState } from "react";
import type { ActivityEvent } from "../types";

interface DbEventRow {
  id: string;
  timestamp: string;
  event_type: string;
  listing_id: string;
}

interface DbViewProps {
  recentEvents: ActivityEvent[];
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("en-AU", { hour12: false });
  } catch {
    return iso;
  }
}

export default function DbView({ recentEvents }: DbViewProps) {
  const [totalListings, setTotalListings] = useState<number | null>(null);
  const [eventsToday, setEventsToday] = useState(0);
  const [undervaluedCount, setUndervaluedCount] = useState(0);
  const [dbRows, setDbRows] = useState<DbEventRow[]>([]);

  // Derive live counters from incoming events.
  useEffect(() => {
    const relevant = recentEvents.filter(
      (e) => e.category === "DB_WRITE" || e.category === "EVENT",
    );
    if (relevant.length === 0) return;

    const todayPrefix = new Date().toISOString().slice(0, 10);
    const todayCount = recentEvents.filter(
      (e) => e.category === "EVENT" && e.timestamp.startsWith(todayPrefix),
    ).length;
    setEventsToday(todayCount);

    // Tally undervalued from VALUATION events.
    const undervalued = recentEvents
      .filter((e) => e.category === "VALUATION" && e.detail)
      .reduce(
        (sum, e) =>
          sum + ((e.detail as Record<string, number>)["undervalued"] ?? 0),
        0,
      );
    setUndervaluedCount(undervalued);

    // Build the live events table rows from EVENT-category messages.
    const rows: DbEventRow[] = recentEvents
      .filter((e) => e.category === "EVENT" && e.detail)
      .slice(-20)
      .map((e) => ({
        id: e.id,
        timestamp: e.timestamp,
        event_type: String(
          (e.detail as Record<string, unknown>)["event_type"] ?? "UNKNOWN",
        ),
        listing_id: String(
          (e.detail as Record<string, unknown>)["listing_id"] ?? "—",
        ),
      }))
      .reverse();
    setDbRows(rows);

    // Estimate total listings from DB_WRITE inserts (rough proxy).
    const insertCount = recentEvents.filter(
      (e) =>
        e.category === "DB_WRITE" &&
        e.detail &&
        (e.detail as Record<string, string>)["table"] === "listings",
    ).length;
    setTotalListings((prev) =>
      prev === null ? insertCount : prev + insertCount,
    );
  }, [recentEvents]);

  return (
    <section aria-labelledby="db-title" className="flex h-full flex-col">
      <h2 id="db-title" className="panel-title px-4 py-3">
        Database
      </h2>

      {/* Counters */}
      <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
        <div className="flex flex-col-reverse px-4 py-3">
          <dt className="text-xs text-muted">Listings</dt>
          <dd className="text-2xl font-semibold tracking-tight">
            {totalListings ?? "—"}
          </dd>
        </div>
        <div className="flex flex-col-reverse px-4 py-3">
          <dt className="text-xs text-muted">Events today</dt>
          <dd className="text-2xl font-semibold tracking-tight">
            {eventsToday}
          </dd>
        </div>
        <div className="flex flex-col-reverse px-4 py-3">
          <dt className="text-xs text-muted">Undervalued</dt>
          <dd className="text-2xl font-semibold tracking-tight text-brand">
            {undervaluedCount}
          </dd>
        </div>
      </dl>

      {/* Live events table */}
      <div className="max-h-80 flex-1 overflow-y-auto lg:max-h-none">
        <table className="w-full text-sm">
          <caption className="sr-only">Listing events written this session</caption>
          <thead>
            <tr className="sticky top-0 border-b border-line bg-paper text-left">
              <th scope="col" className="col-head">Time</th>
              <th scope="col" className="col-head">Event</th>
              <th scope="col" className="col-head">Listing</th>
            </tr>
          </thead>
          <tbody>
            {dbRows.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-base text-muted">
                  No listing events yet. Price drops and auction changes found
                  during ingestion are listed here.
                </td>
              </tr>
            )}
            {dbRows.map((row) => (
              <tr key={row.id} className="border-b border-line hover:bg-sunken">
                <td className="px-4 py-2 text-muted">
                  {formatTime(row.timestamp)}
                </td>
                <td className="px-4 py-2 font-medium text-signal">
                  {row.event_type.replace(/_/g, " ").toLowerCase()}
                </td>
                <td className="px-4 py-2 font-mono text-xs">{row.listing_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
