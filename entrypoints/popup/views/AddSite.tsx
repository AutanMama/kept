import { useState, type FormEvent } from "react";
import { AlertIcon, BackHeader, Button } from "@/components/ui";
import { askAccess } from "@/lib/access";
import { addSites, hostOf } from "@/lib/store";
import type { Tab } from "../App";

/** "work.mercor.com" -> "Mercor" */
function guessName(url: string | undefined) {
  if (!url || !/^https?:/.test(url)) return "";
  const parts = hostOf(url).split(".");
  const word = (parts.length > 2 ? parts[parts.length - 2] : parts[0]) ?? "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Adds the page in the current tab as a site. Sites from the list are added on the setup page instead. */
export default function AddSite({ tab, onDone }: { tab: Tab | undefined; onDone: () => void }) {
  const [name, setName] = useState(guessName(tab?.url));
  const [error, setError] = useState("");
  const url = tab?.url ?? "";

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Give the site a name.");
    // Ask in the same click, before anything is awaited, or the browser refuses.
    askAccess(hostOf(url));
    addSites([{ name, url }]).then(onDone);
  }

  return (
    <>
      <BackHeader title="Add this page" onBack={onDone} />
      <form onSubmit={submit} className="px-4 py-4">
        <label className="block font-medium">
          Name
          <input
            className="mt-1.5 w-full rounded-sm border border-line bg-paper px-2.5 py-2 text-ink outline-none focus:border-ink"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <p className="mt-3 font-mono text-xs break-all text-muted">{url}</p>
        <p className="mt-3 text-[13px] leading-snug text-muted">
          Add it from the page where the site asks for your CV. Your browser will ask to let Kept work on this site.
        </p>
        {error && (
          <p role="alert" className="mt-3 flex gap-2 text-[13px] text-error">
            <AlertIcon />
            {error}
          </p>
        )}
        <div className="mt-5 flex gap-2">
          <Button type="submit" variant="stamp" className="px-3.5 py-2 text-sm">
            Add site
          </Button>
          <Button onClick={onDone} className="px-3.5 py-2 text-sm">
            Cancel
          </Button>
        </div>
      </form>
    </>
  );
}
