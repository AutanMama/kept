import { browser } from "#imports";

/**
 * Kept asks for access one site at a time, only for sites the user adds.
 * With access, "Update all" can put the CV in that site's upload page by itself.
 */
export const originsFor = (host: string) => [`*://${host}/*`, `*://*.${host}/*`];

export function hasAccess(host: string) {
  return browser.permissions.contains({ origins: originsFor(host) });
}

/** Must be called straight from a click, before any await, or the browser refuses. */
export function askAccess(...hosts: string[]) {
  return browser.permissions.request({ origins: hosts.flatMap(originsFor) }).catch(() => false);
}
