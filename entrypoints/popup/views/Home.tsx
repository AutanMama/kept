import { browser } from "#imports";
import { Button, CheckIcon, DocIcon, Footer, Header, Stamp, ThemeButton, Wordmark } from "@/components/ui";
import { fileSize, shortDate, siteStatus } from "@/lib/format";
import type { Message } from "@/lib/messages";
import { openAndClose, uploadPageUrl } from "@/lib/open";
import { markSaved, type CvVersion, type Run, type Site, type Waiting } from "@/lib/store";
import type { Tab } from "../App";
import HereBanner from "./HereBanner";
import RunPanel from "./RunPanel";

type Props = {
  latest: CvVersion;
  sites: Site[];
  here: Site | undefined;
  tab: Tab | undefined;
  waiting: Waiting;
  run: Run | null;
  onAdd: () => void;
  onHistory: () => void;
  onSite: (id: string) => void;
};

export default function Home({ latest, sites, here, tab, waiting, run, onAdd, onHistory, onSite }: Props) {
  const rows = sites
    .map((site) => ({
      site,
      status: siteStatus(site.version, latest.v),
      inBox: waiting[site.id] === latest.v,
    }))
    .sort((a, b) => Number(b.status.behind) - Number(a.status.behind) || a.site.name.localeCompare(b.site.name));
  const behind = rows.filter((r) => r.status.behind).length;
  const onWebPage = !!tab?.url && /^https?:/.test(tab.url);
  const showRun = run !== null && run.v === latest.v;
  // On a site's page, offer to put the CV in here, unless Update all already did.
  const hereState = showRun ? run.items.find((i) => i.siteId === here?.id)?.state : undefined;
  const showHere = hereState !== "in-box" && hereState !== "opening";

  return (
    <>
      <Header
        left={<Wordmark />}
        right={
          <div className="flex items-center gap-2">
            <ThemeButton />
            <Button onClick={onHistory} aria-label="Version history">
              History
            </Button>
          </div>
        }
      />

      {showHere && here && tab?.id !== undefined && tab.url && (
        <HereBanner
          site={here}
          latest={latest}
          tabId={tab.id}
          tabUrl={tab.url}
          waiting={waiting[here.id] === latest.v}
        />
      )}
      {showRun && <RunPanel run={run} sites={sites} latest={latest} />}

      <section className="flex items-center gap-3 border-b border-line px-4 py-4">
        <DocIcon />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{latest.name}</p>
          <p className="mt-0.5 text-xs text-muted">
            saved {shortDate(latest.savedAt)} · {fileSize(latest.size)}
          </p>
        </div>
        <Stamp v={latest.v} />
      </section>
      <div className="border-b border-line px-4 py-2.5">
        <Button variant="plain" className="-ml-2.5" onClick={() => openAndClose(uploadPageUrl())}>
          + Save a new version
        </Button>
      </div>

      {/* While Update all is showing, the panel above already lists every site that's behind. */}
      {!showRun && (
        <>
          <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-2">
            <p className="text-[13px] font-semibold">
              Your sites
              {sites.length > 0 && (
                <span className="font-normal text-muted"> · {behind === 0 ? "all current" : `${behind} behind`}</span>
              )}
            </p>
            {behind > 0 && (
              <Button
                variant="stamp"
                onClick={() =>
                  browser.runtime.sendMessage({
                    type: "update-all",
                  } satisfies Message)
                }
              >
                {behind === 1 ? "Update 1 site" : `Update all ${behind}`}
              </Button>
            )}
          </div>

          {rows.length === 0 ? (
            <p className="px-4 pb-5 leading-relaxed text-muted">
              Click Add sites and tick the job sites where you keep your CV.
            </p>
          ) : (
            <ul className="max-h-[330px] overflow-y-auto">
              {rows.map(({ site, status, inBox }) => (
                <li
                  key={site.id}
                  className={`flex items-center gap-3 border-t border-line px-4 py-2.5 ${status.behind ? "hover:bg-stamp-soft" : "hover:bg-surface"}`}
                >
                  <button type="button" onClick={() => onSite(site.id)} className="min-w-0 flex-1 text-left">
                    <span className="block truncate font-medium">{site.name}</span>
                    <span className={`mt-0.5 block text-[13px] ${status.behind ? "text-stamp" : "text-muted"}`}>
                      {inBox ? `v${latest.v} in the box · not saved yet` : status.text}
                    </span>
                  </button>
                  {site.id === here?.id ? (
                    <span className="text-xs text-muted">this tab</span>
                  ) : inBox ? (
                    <Button onClick={() => markSaved(site.id, latest.v)}>I saved it</Button>
                  ) : status.behind ? (
                    <Button onClick={() => openAndClose(site.url)}>Open</Button>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs font-medium">
                      <CheckIcon /> Current
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {!showRun && (
        <div className="flex gap-2 border-t border-line px-4 py-3">
          <Button className="flex-1" onClick={() => openAndClose(uploadPageUrl("#sites"))}>
            + Add sites
          </Button>
          {onWebPage && !here && (
            <Button className="flex-1" onClick={onAdd}>
              Add this page
            </Button>
          )}
        </div>
      )}
      <Footer />
    </>
  );
}
