import { browser } from "#imports";
import { AlertIcon, Button, CheckIcon } from "@/components/ui";
import { askAccess } from "@/lib/access";
import { markSaved, runItem, type CvVersion, type Run, type RunItem, type Site } from "@/lib/store";
import type { Message } from "@/lib/messages";

const send = (message: Message) => browser.runtime.sendMessage(message);

async function goToTab(tabId: number) {
  const tab = await browser.tabs.update(tabId, { active: true });
  if (tab?.windowId !== undefined) await browser.windows.update(tab.windowId, { focused: true });
  window.close();
}

/** Progress of "Update all": one row per site that was behind. */
export default function RunPanel({ run, sites, latest }: { run: Run; sites: Site[]; latest: CvVersion }) {
  const rows = run.items
    .map((item) => ({ item, site: sites.find((s) => s.id === item.siteId) }))
    .filter((r): r is { item: RunItem; site: Site } => !!r.site);
  const working = rows.some((r) => r.item.state === "opening");
  const toSave = rows.filter((r) => r.item.state === "in-box" && r.site.version !== latest.v);

  async function allSaved() {
    for (const { site } of toSave) await markSaved(site.id, latest.v);
  }

  return (
    <section className="border-b border-line bg-surface">
      <div className="flex items-baseline justify-between px-4 pt-4 pb-2">
        <p className="font-semibold">{working ? `Putting v${run.v} in…` : `Update to v${run.v}`}</p>
        {!working && (
          <Button variant="plain" className="-mr-2.5" onClick={() => runItem.setValue(null)}>
            Close
          </Button>
        )}
      </div>
      <ul>
        {rows.map(({ item, site }) => (
          <li key={site.id} className="flex items-center gap-3 border-t border-line px-4 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{site.name}</p>
              <RunStatus item={item} saved={site.version === latest.v} v={run.v} />
            </div>
            <RunAction item={item} site={site} saved={site.version === latest.v} />
          </li>
        ))}
      </ul>
      {!working && toSave.length > 0 && (
        <div className="border-t border-line px-4 py-3">
          <p className="text-[13px] leading-snug text-muted">
            Check each tab shows v{run.v}. Some sites save straight away, others need you to press save.
          </p>
          <Button variant="stamp" className="mt-2.5" onClick={allSaved}>
            {toSave.length === 1 ? "I saved it" : `I saved all ${toSave.length}`}
          </Button>
        </div>
      )}
    </section>
  );
}

function RunStatus({ item, saved, v }: { item: RunItem; saved: boolean; v: number }) {
  const line = "mt-0.5 block font-mono text-xs";
  if (saved)
    return (
      <span className={`${line} flex items-center gap-1.5 text-ink`}>
        <CheckIcon /> saved v{v}
      </span>
    );
  switch (item.state) {
    case "opening":
      return <span className={`${line} text-muted`}>opening the page…</span>;
    case "in-box":
      return <span className={`${line} text-stamp`}>v{v} is in the box · check the tab</span>;
    case "no-box":
      return (
        <span className={`${line} flex gap-1.5 text-error`}>
          <AlertIcon /> no upload box found. Signed out?
        </span>
      );
    case "no-access":
      return <span className={`${line} text-muted`}>Kept isn't allowed on this site yet</span>;
    default:
      return (
        <span className={`${line} flex gap-1.5 text-error`}>
          <AlertIcon /> the browser blocked this page
        </span>
      );
  }
}

function RunAction({ item, site, saved }: { item: RunItem; site: Site; saved: boolean }) {
  if (saved || item.state === "opening") return null;
  if (item.state === "no-access")
    return (
      <Button
        variant="stamp"
        onClick={async () => {
          if (await askAccess(site.host)) send({ type: "retry", siteId: site.id });
        }}
      >
        Allow
      </Button>
    );
  return (
    <div className="flex gap-1.5">
      {item.state === "no-box" && <Button onClick={() => send({ type: "retry", siteId: site.id })}>Retry</Button>}
      {item.tabId !== undefined && <Button onClick={() => goToTab(item.tabId!)}>Go to tab</Button>}
    </div>
  );
}
