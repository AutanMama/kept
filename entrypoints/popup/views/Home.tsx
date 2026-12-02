import { Button, DocIcon, Footer, Header, SectionLabel, Stamp, Wordmark, CheckIcon } from "@/components/ui";
import { fileSize, shortDate, siteStatus } from "@/lib/format";
import { openAndClose, uploadPageUrl } from "@/lib/open";
import type { CvVersion, Pending, Site } from "@/lib/store";
import type { Tab } from "../App";
import HereBanner from "./HereBanner";

type Props = {
  latest: CvVersion;
  sites: Site[];
  here: Site | undefined;
  tab: Tab | undefined;
  pending: Pending | null;
  onAdd: () => void;
  onHistory: () => void;
  onSite: (id: string) => void;
};

export default function Home({ latest, sites, here, tab, pending, onAdd, onHistory, onSite }: Props) {
  const rows = sites
    .map((site) => ({ site, status: siteStatus(site.version, latest.v) }))
    .sort((a, b) => Number(b.status.behind) - Number(a.status.behind) || a.site.name.localeCompare(b.site.name));
  const behind = rows.filter((r) => r.status.behind).length;
  const onWebPage = !!tab?.url && /^https?:/.test(tab.url);

  return (
    <>
      <Header
        left={<Wordmark />}
        right={
          <Button onClick={onHistory} aria-label="Version history">
            History
          </Button>
        }
      />

      {here && tab?.id !== undefined && <HereBanner site={here} latest={latest} tabId={tab.id} pending={pending} />}

      <section className="flex items-center gap-3 border-b border-line px-4 py-4">
        <DocIcon />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{latest.name}</p>
          <p className="mt-0.5 font-mono text-xs text-muted">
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

      <SectionLabel>
        Your sites{sites.length > 0 && ` · ${behind === 0 ? "all current" : `${behind} behind`}`}
      </SectionLabel>

      {rows.length === 0 ? (
        <p className="px-4 pb-5 leading-relaxed text-muted">
          Open the page where a job site asks for your CV, then click Kept and add it here.
        </p>
      ) : (
        <ul className="max-h-[260px] overflow-y-auto">
          {rows.map(({ site, status }) => (
            <li
              key={site.id}
              className={`flex items-center gap-3 border-t border-line px-4 py-2.5 ${status.behind ? "hover:bg-stamp-soft" : "hover:bg-surface"}`}
            >
              <button type="button" onClick={() => onSite(site.id)} className="min-w-0 flex-1 text-left">
                <span className="block truncate font-medium">{site.name}</span>
                <span className={`mt-0.5 block font-mono text-xs ${status.behind ? "text-stamp" : "text-muted"}`}>
                  {status.text}
                </span>
              </button>
              {site.id === here?.id ? (
                <span className="font-mono text-xs text-muted">this tab</span>
              ) : status.behind ? (
                <Button variant="stamp" onClick={() => openAndClose(site.url)}>
                  Update
                </Button>
              ) : (
                <span className="flex items-center gap-1.5 font-mono text-xs font-medium">
                  <CheckIcon /> Current
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {onWebPage && !here && (
        <div className="border-t border-line px-4 py-3">
          <Button onClick={onAdd} className="w-full">
            Add this page as a site
          </Button>
        </div>
      )}
      <Footer />
    </>
  );
}
