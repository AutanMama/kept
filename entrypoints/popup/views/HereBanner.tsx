import { useState } from "react";
import { AlertIcon, Button } from "@/components/ui";
import { markSaved, setRunState, setWaiting, updateSite, type CvVersion, type Site } from "@/lib/store";
import { putCvInTab } from "@/lib/tab";

type Problem = "no-box" | "blocked" | "no-file";

const problems: Record<Problem, string> = {
  "no-box":
    "Kept couldn't find an upload box on this page. Open the page where the site asks for your CV, then try again.",
  blocked: "Browsers don't let extensions work on this page.",
  "no-file": "The file for this version is missing. Save your CV again from the main screen.",
};

/** Shown at the top of the popup when the current tab is one of the user's sites. */
export default function HereBanner({
  site,
  latest,
  tabId,
  tabUrl,
  waiting,
}: {
  site: Site;
  latest: CvVersion;
  tabId: number;
  tabUrl: string;
  waiting: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const current = site.version === latest.v;

  async function put() {
    setBusy(true);
    setProblem(null);
    const result = await putCvInTab(tabId, latest);
    setBusy(false);
    if (result === "ok") {
      // This page has a working upload box, so it's the one to open next time.
      if (tabUrl !== site.url) await updateSite(site.id, { url: tabUrl });
      await setWaiting(site.id, latest.v);
      await setRunState(site.id, "in-box");
    } else setProblem(result);
  }

  const saved = () => markSaved(site.id, latest.v);

  let body;
  if (waiting) {
    body = (
      <>
        <p className="leading-relaxed">
          <span className="font-semibold">v{latest.v} should now be in the upload box.</span> Check the page shows{" "}
          <span className="font-mono text-[13px]">{latest.name}</span>, then save it on {site.name}.
        </p>
        <div className="mt-3 flex gap-2">
          <Button variant="stamp" onClick={saved}>
            I saved it
          </Button>
          <Button onClick={() => setWaiting(site.id, null)}>Not yet</Button>
        </div>
      </>
    );
  } else {
    body = (
      <>
        <p className="leading-relaxed">
          {current ? (
            <>
              <span className="font-semibold">{site.name}</span> already has v{latest.v}.
            </>
          ) : (
            <>
              You're on <span className="font-semibold">{site.name}</span>. Put v{latest.v} in the upload box on this
              page?
            </>
          )}
        </p>
        <Button variant={current ? "ghost" : "stamp"} className="mt-3" disabled={busy} onClick={put}>
          {busy ? "Working…" : current ? "Put it in again" : `Put v${latest.v} in this page`}
        </Button>
        {problem && (
          <p role="alert" className="mt-3 flex gap-2 text-[13px] leading-snug text-error">
            <AlertIcon />
            {problems[problem]}
          </p>
        )}
      </>
    );
  }

  return <section className="border-b border-line bg-surface px-4 py-4">{body}</section>;
}
