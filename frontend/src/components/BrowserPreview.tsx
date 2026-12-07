import type { ActivityEvent, ScrapingDetail } from "../types";

interface FetchRow {
  id: string;
  timestamp: string;
  url: string;
  status: number;
  ms: number;
  count: number;
}

interface BrowserPreviewProps {
  recentEvents: ActivityEvent[];
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("en-AU", { hour12: false });
  } catch {
    return iso;
  }
}

function statusColor(code: number): string {
  // A routine 200 stays neutral; only redirects and failures take colour.
  if (code >= 200 && code < 300) return "text-ink";
  if (code >= 300 && code < 400) return "text-signal";
  return "text-over";
}

export default function BrowserPreview({ recentEvents }: BrowserPreviewProps) {
  const rows: FetchRow[] = recentEvents
    .filter(
      (e) =>
        e.category === "SCRAPING" && e.detail && "url" in (e.detail as object),
    )
    .slice(-50)
    .map((e) => {
      const d = e.detail as unknown as ScrapingDetail;
      return {
        id: e.id,
        timestamp: e.timestamp,
        url: d.url,
        status: d.status,
        ms: d.ms,
        count: d.count,
      };
    })
    .reverse();

  return (
    <section aria-labelledby="fetch-title" className="flex h-full flex-col">
      <h2 id="fetch-title" className="panel-title px-4 py-3">
        Scraper fetches
      </h2>
      <div className="max-h-72 flex-1 overflow-auto border-t border-line lg:max-h-none">
        <table className="w-full text-sm">
          <caption className="sr-only">
            Pages the scraper requested, newest first
          </caption>
          <thead>
            <tr className="sticky top-0 border-b border-line bg-paper text-left">
              <th scope="col" className="col-head hidden sm:table-cell">Time</th>
              <th scope="col" className="col-head w-full">URL</th>
              <th scope="col" className="col-head pl-0 text-right">Status</th>
              <th scope="col" className="col-head pl-0 text-right">Response</th>
              <th scope="col" className="col-head pl-0 text-right">Listings</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-base text-muted">
                  No scrape fetches recorded yet — run the scraper to see
                  entries here.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line hover:bg-sunken">
                <td className="hidden whitespace-nowrap px-4 py-2 text-muted sm:table-cell">
                  {formatTime(row.timestamp)}
                </td>
                {/* Truncate from the left so the suburb at the end stays readable. */}
                <td
                  className="max-w-0 truncate px-4 py-2 text-left font-mono text-xs [direction:rtl]"
                  title={row.url}
                >
                  <bdi dir="ltr">{row.url}</bdi>
                </td>
                <td
                  className={`py-2 pl-0 pr-4 text-right font-medium ${statusColor(row.status)}`}
                >
                  {row.status}
                </td>
                <td className="whitespace-nowrap py-2 pl-0 pr-4 text-right">
                  {row.ms.toLocaleString()} ms
                </td>
                <td className="py-2 pl-0 pr-4 text-right font-medium">{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
