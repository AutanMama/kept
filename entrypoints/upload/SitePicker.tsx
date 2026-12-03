import { useState } from "react";
import { askAccess } from "@/lib/access";
import { catalog } from "@/lib/catalog";
import { addSites, type Site } from "@/lib/store";

/**
 * Tick the job sites you use. One click adds them all and asks for access to all
 * of them in a single browser prompt.
 */
export default function SitePicker({ sites, onAdded }: { sites: Site[]; onAdded: (count: number) => void }) {
  const added = new Set(sites.map((s) => s.host));
  const available = catalog.filter((c) => !added.has(c.host));
  const [picked, setPicked] = useState<Set<string>>(new Set());

  function toggle(host: string) {
    const next = new Set(picked);
    if (next.has(host)) next.delete(host);
    else next.add(host);
    setPicked(next);
  }

  function add() {
    const chosen = available.filter((c) => picked.has(c.host));
    // Ask in the same click, before anything is awaited, or the browser refuses.
    askAccess(...chosen.map((c) => c.host));
    addSites(chosen).then(() => onAdded(chosen.length));
  }

  return (
    <div>
      <ul className="overflow-hidden rounded-sm border border-line bg-paper">
        {catalog.map((c) => {
          const isAdded = added.has(c.host);
          return (
            <li key={c.host} className="border-t border-line first:border-t-0">
              <label
                className={`flex items-center gap-3 px-4 py-3 ${isAdded ? "cursor-default" : "cursor-pointer hover:bg-surface"}`}
              >
                <input
                  type="checkbox"
                  className="size-4 accent-stamp"
                  checked={isAdded || picked.has(c.host)}
                  disabled={isAdded}
                  onChange={() => toggle(c.host)}
                />
                <span className="flex-1">
                  <span className="block font-medium">{c.name}</span>
                  <span className="block font-mono text-xs text-muted">
                    {c.host}
                    {c.note && ` · ${c.note}`}
                  </span>
                </span>
                {isAdded && <span className="font-mono text-xs text-muted">added</span>}
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        Not listed? Open that site's CV upload page, click Kept in your toolbar and choose Add this page.
      </p>
      <button
        type="button"
        disabled={picked.size === 0}
        onClick={add}
        className="mt-5 rounded-sm bg-stamp px-4 py-2.5 text-sm font-semibold text-on-stamp hover:brightness-95 disabled:cursor-default disabled:opacity-40"
      >
        {picked.size === 0 ? "Tick your sites" : picked.size === 1 ? "Add 1 site" : `Add ${picked.size} sites`}
      </button>
      <p className="mt-3 text-xs leading-snug text-muted">
        Your browser will ask once to let Kept work on these sites. That's what lets Update all put your CV in for you.
      </p>
    </div>
  );
}
