import { useState } from "react";
import { BackHeader, Button } from "@/components/ui";
import { shortDate, siteStatus } from "@/lib/format";
import { openAndClose } from "@/lib/open";
import { markSaved, removeSite, type CvVersion, type Site } from "@/lib/store";

export default function SiteDetail({ site, latest, onBack }: { site: Site; latest: CvVersion; onBack: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const status = siteStatus(site.version, latest.v);

  return (
    <>
      <BackHeader title={site.name} onBack={onBack} />
      <section className="px-4 py-4">
        <p className={`font-mono text-[13px] ${status.behind ? "text-stamp" : "text-muted"}`}>{status.text}</p>
        {site.updatedAt && <p className="mt-1 font-mono text-xs text-muted">last updated {shortDate(site.updatedAt)}</p>}
        <p className="mt-4 text-xs font-medium text-muted">Upload page</p>
        <p className="mt-1 font-mono text-xs break-all">{site.url}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant={status.behind ? "stamp" : "ghost"} onClick={() => openAndClose(site.url)}>
            Open upload page
          </Button>
          {status.behind && <Button onClick={() => markSaved(site.id, latest.v)}>It already has v{latest.v}</Button>}
        </div>
      </section>

      <section className="border-t border-line px-4 py-4">
        {confirm ? (
          <>
            <p>Remove {site.name} from Kept? Your CV on the site stays as it is.</p>
            <div className="mt-3 flex gap-2">
              <Button
                variant="danger"
                onClick={async () => {
                  await removeSite(site.id);
                  onBack();
                }}
              >
                Remove
              </Button>
              <Button onClick={() => setConfirm(false)}>Keep it</Button>
            </div>
          </>
        ) : (
          <Button variant="danger-plain" className="-ml-2.5" onClick={() => setConfirm(true)}>
            Remove this site
          </Button>
        )}
      </section>
    </>
  );
}
