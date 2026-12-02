import { browser } from "#imports";
import { getFile, type CvVersion } from "./store";
import { putFileInPage, type PutResult } from "./put-file";

export async function currentTab() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  return tab;
}

/** "ok" | "no-box" | "blocked" (a page extensions aren't allowed to touch) */
export async function putCvInTab(tabId: number, cv: CvVersion) {
  const data = await getFile(cv.v);
  if (!data) return "no-file" as const;
  try {
    const results = await browser.scripting.executeScript({
      target: { tabId, allFrames: true },
      func: putFileInPage,
      args: [data, cv.name, cv.type],
    });
    const worked = results.some((r) => (r.result as PutResult | undefined)?.ok);
    return worked ? ("ok" as const) : ("no-box" as const);
  } catch {
    return "blocked" as const;
  }
}
