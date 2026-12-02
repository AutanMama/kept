import { storage } from "#imports";

/** One saved copy of the CV. The file itself is stored under its own key. */
export type CvVersion = {
  v: number;
  name: string;
  size: number;
  type: string;
  savedAt: number;
};

/**
 * A job site where the CV lives.
 * version: the CV version the site has. 0 = an older copy from before Kept, null = nothing uploaded yet.
 */
export type Site = {
  id: string;
  name: string;
  url: string;
  host: string;
  version: number | null;
  updatedAt: number | null;
};

/** Set when Kept has put a file into a page and is waiting for the user to save it there. */
export type Pending = { siteId: string; v: number; at: number };

export const versionsItem = storage.defineItem<CvVersion[]>("local:versions", { fallback: [] });
export const sitesItem = storage.defineItem<Site[]>("local:sites", { fallback: [] });
export const pendingItem = storage.defineItem<Pending | null>("local:pending", { fallback: null });

// Older files are dropped to save space. Their record stays in the history.
const FILES_TO_KEEP = 5;
const fileKey = (v: number) => `local:file:${v}` as const;

export async function saveNewVersion(file: File): Promise<CvVersion> {
  const versions = await versionsItem.getValue();
  const entry: CvVersion = {
    v: (versions.at(-1)?.v ?? 0) + 1,
    name: file.name,
    size: file.size,
    type: file.type || "application/pdf",
    savedAt: Date.now(),
  };
  await storage.setItem(fileKey(entry.v), await toBase64(file));
  const next = [...versions, entry];
  await versionsItem.setValue(next);
  for (const old of next.slice(0, -FILES_TO_KEEP)) await storage.removeItem(fileKey(old.v));
  return entry;
}

export function getFile(v: number) {
  return storage.getItem<string>(fileKey(v));
}

export async function addSite(input: { name: string; url: string; version: number | null }) {
  const site: Site = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    url: input.url,
    host: new URL(input.url).hostname.replace(/^www\./, ""),
    version: input.version,
    updatedAt: input.version ? Date.now() : null,
  };
  await sitesItem.setValue([...(await sitesItem.getValue()), site]);
  return site;
}

export async function updateSite(id: string, patch: Partial<Site>) {
  const sites = await sitesItem.getValue();
  await sitesItem.setValue(sites.map((s) => (s.id === id ? { ...s, ...patch } : s)));
}

export async function removeSite(id: string) {
  await sitesItem.setValue((await sitesItem.getValue()).filter((s) => s.id !== id));
}

export function markSaved(id: string, v: number) {
  return updateSite(id, { version: v, updatedAt: Date.now() });
}

/** The site that matches a page address, if the user has added it. */
export function siteForUrl(sites: Site[], url: string | undefined) {
  if (!url || !/^https?:/.test(url)) return undefined;
  const host = new URL(url).hostname.replace(/^www\./, "");
  return sites.find((s) => host === s.host || host.endsWith(`.${s.host}`));
}

async function toBase64(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(out);
}
