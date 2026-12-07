import { useCallback, useState } from "react";
import ActivityFeed from "../components/ActivityFeed";
import BrowserPreview from "../components/BrowserPreview";
import DbView from "../components/DbView";
import HealthBar from "../components/HealthBar";
import TriggerPanel from "../components/TriggerPanel";
import type { ActivityEvent } from "../types";

export default function DebugPage() {
  const [allEvents, setAllEvents] = useState<ActivityEvent[]>([]);

  const handleEvent = useCallback((event: ActivityEvent) => {
    setAllEvents((prev) => [...prev, event]);
  }, []);

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:min-h-[40rem] lg:overflow-hidden">
      {/* TOP — name and system health */}
      <HealthBar />

      {/* Manual triggers sit above the feed they write to */}
      <TriggerPanel />

      {/* Panels stack on small screens; two columns from lg up */}
      <main className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">
          {/* Activity feed */}
          <div className="h-[70vh] min-h-[20rem] bg-surface lg:h-auto lg:min-h-0 lg:flex-1">
            <ActivityFeed onEvent={handleEvent} />
          </div>

          {/* Scraper fetch log */}
          <div className="shrink-0 border-t border-line-strong bg-surface lg:h-56">
            <BrowserPreview recentEvents={allEvents} />
          </div>
        </div>

        {/* Database counters and listing events */}
        <aside className="shrink-0 border-t border-line-strong bg-surface lg:w-[22rem] lg:border-l lg:border-t-0">
          <DbView recentEvents={allEvents} />
        </aside>
      </main>
    </div>
  );
}
