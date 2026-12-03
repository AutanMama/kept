import { useState, type FormEvent } from "react";
import { AlertIcon, BackHeader, Button } from "@/components/ui";
import { askAccess } from "@/lib/access";
import { addSite, type CvVersion } from "@/lib/store";
import type { Tab } from "../App";

/** "work.mercor.com" -> "Mercor" */
function guessName(url: string | undefined) {
  if (!url || !/^https?:/.test(url)) return "";
  const parts = new URL(url).hostname.replace(/^www\./, "").split(".");
  const word = (parts.length > 2 ? parts[parts.length - 2] : parts[0]) ?? "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

type Has = "latest" | "older" | "none";

export default function AddSite({
  tab,
  latest,
  onDone,
}: {
  tab: Tab | undefined;
  latest: CvVersion;
  onDone: () => void;
}) {
  const [name, setName] = useState(guessName(tab?.url));
  const [url, setUrl] = useState(tab?.url && /^https?:/.test(tab.url) ? tab.url : "");
  const [has, setHas] = useState<Has>("older");
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Give the site a name.");
    let host: string;
    try {
      const parsed = new URL(url);
      if (!/^https?:$/.test(parsed.protocol)) throw new Error();
      host = parsed.hostname.replace(/^www\./, "");
    } catch {
      return setError("The link should start with https://");
    }
    // Ask for access in the same click, before anything else is awaited, or the
    // browser refuses. The site is saved either way; access can be given later.
    askAccess(host);
    addSite({ name, url, version: has === "latest" ? latest.v : has === "older" ? 0 : null }).then(onDone);
  }

  const field =
    "mt-1.5 w-full rounded-sm border border-line bg-paper px-2.5 py-2 text-ink outline-none focus:border-ink";
  const choices: [Has, string][] = [
    ["latest", `My latest CV (v${latest.v})`],
    ["older", "An older CV"],
    ["none", "Nothing yet"],
  ];

  return (
    <>
      <BackHeader title="Add a site" onBack={onDone} />
      <form onSubmit={submit} className="px-4 py-4">
        <label className="block font-medium">
          Name
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Mercor" />
        </label>
        <label className="mt-4 block font-medium">
          Upload page link
          <input
            className={`${field} font-mono text-xs`}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://"
          />
          <span className="mt-1.5 block text-xs leading-snug font-normal text-muted">
            The page where this site asks for your CV. The Update button opens it.
          </span>
        </label>

        <fieldset className="mt-4">
          <legend className="font-medium">What does this site have now?</legend>
          <div className="mt-1.5 overflow-hidden rounded-sm border border-line">
            {choices.map(([value, label]) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2.5 border-t border-line px-2.5 py-2 first:border-t-0 has-[:checked]:bg-surface"
              >
                <input
                  type="radio"
                  name="has"
                  value={value}
                  checked={has === value}
                  onChange={() => setHas(value)}
                  className="accent-stamp"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-4 text-xs leading-snug text-muted">
          Your browser will ask to let Kept work on this site. That's what lets Update all put your CV in for you.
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
