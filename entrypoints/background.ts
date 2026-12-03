import { browser, defineBackground } from "#imports";
import { hasAccess } from "@/lib/access";
import { runItem, setWaiting, sitesItem, versionsItem, type RunItem } from "@/lib/store";
import { putWhenReady, waitForLoad } from "@/lib/tab";
import type { Message } from "@/lib/messages";

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message: Message) => {
    if (message?.type === "update-all") updateAll();
    if (message?.type === "retry") retry(message.siteId);
  });
});

// Several sites finish at different times. Updates to the run go through one queue
// so they don't overwrite each other.
let queue = Promise.resolve();
function patchItem(siteId: string, patch: Partial<RunItem>) {
  queue = queue.then(async () => {
    const run = await runItem.getValue();
    if (!run) return;
    await runItem.setValue({
      ...run,
      items: run.items.map((item) => (item.siteId === siteId ? { ...item, ...patch } : item)),
    });
  });
  return queue;
}

async function updateAll() {
  const latest = (await versionsItem.getValue()).at(-1);
  if (!latest) return;
  const behind = (await sitesItem.getValue()).filter((s) => s.version !== latest.v);

  const items: RunItem[] = await Promise.all(
    behind.map(
      async (site) => ({ siteId: site.id, state: (await hasAccess(site.host)) ? "opening" : "no-access" }) as RunItem,
    ),
  );
  await runItem.setValue({ v: latest.v, startedAt: Date.now(), items });

  await Promise.all(items.filter((item) => item.state === "opening").map((item) => openAndPut(item.siteId)));
}

async function openAndPut(siteId: string, reuseTabId?: number) {
  const latest = (await versionsItem.getValue()).at(-1);
  const site = (await sitesItem.getValue()).find((s) => s.id === siteId);
  if (!latest || !site) return;

  const tab =
    (reuseTabId !== undefined && (await browser.tabs.update(reuseTabId, { url: site.url }).catch(() => undefined))) ||
    (await browser.tabs.create({ url: site.url, active: false }));
  if (tab.id === undefined) return patchItem(siteId, { state: "blocked" });
  await patchItem(siteId, { state: "opening", tabId: tab.id });
  await waitForLoad(tab.id);

  const outcome = await putWhenReady(tab.id, latest);
  if (outcome === "ok") {
    await setWaiting(siteId, latest.v);
    await patchItem(siteId, { state: "in-box" });
  } else {
    await patchItem(siteId, { state: outcome === "no-box" ? "no-box" : "blocked" });
  }
}

/** Try one site again, e.g. after the user signed in or allowed access. Reuses its tab if it's still open. */
async function retry(siteId: string) {
  const run = await runItem.getValue();
  const old = run?.items.find((i) => i.siteId === siteId);
  await patchItem(siteId, { state: "opening" });
  await openAndPut(siteId, old?.tabId);
}
