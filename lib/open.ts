import { browser } from "#imports";

/** Opens a page in a new tab and closes the popup. */
export async function openAndClose(url: string) {
  await browser.tabs.create({ url });
  window.close();
}

export const uploadPageUrl = (hash = "") => browser.runtime.getURL(`/upload.html${hash}`);
