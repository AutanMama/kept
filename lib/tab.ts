import { browser } from "#imports";
import { getFile, type CvVersion } from "./store";
import { putFileInPage, type PutResult } from "./put-file";

export async function currentTab() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  return tab;
}

export type PutOutcome = "ok" | "no-box" | "blocked" | "no-file";

export async function putCvInTab(tabId: number, cv: CvVersion): Promise<PutOutcome> {
  const data = await getFile(cv.v);
  if (!data) return "no-file";
  try {
    const results = await browser.scripting.executeScript({
      target: { tabId, allFrames: true },
      func: putFileInPage,
      args: [data, cv.name, cv.type],
    });
    return results.some((r) => (r.result as PutResult | undefined)?.ok) ? "ok" : "no-box";
  } catch {
    return "blocked";
  }
}

/** Waits until a tab has finished loading, or gives up after `ms`. */
export function waitForLoad(tabId: number, ms = 20000) {
  return new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      browser.tabs.onUpdated.removeListener(listener);
      resolve();
    };
    const listener = (id: number, info: { status?: string }) => {
      if (id === tabId && info.status === "complete") done();
    };
    const timer = setTimeout(done, ms);
    browser.tabs.onUpdated.addListener(listener);
    browser.tabs.get(tabId).then((t) => t.status === "complete" && done(), done);
  });
}

/**
 * Many job sites draw the upload box a moment after the page loads,
 * so keep trying for a few seconds before giving up.
 */
export async function putWhenReady(tabId: number, cv: CvVersion, tries = 6, gap = 1500) {
  let outcome: PutOutcome = "no-box";
  for (let i = 0; i < tries; i++) {
    outcome = await putCvInTab(tabId, cv);
    if (outcome !== "no-box") return outcome;
    await new Promise((r) => setTimeout(r, gap));
  }
  return outcome;
}
