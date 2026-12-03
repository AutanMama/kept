import { useEffect, useState } from "react";
import { BackHeader, Button, CheckIcon } from "@/components/ui";
import { askAccess, hasAccess } from "@/lib/access";
import { shortDate, siteStatus } from "@/lib/format";
import { openAndClose } from "@/lib/open";
import { markSaved, removeSite, type CvVersion, type Site } from "@/lib/store";

export default function SiteDetail({ site, latest, onBack }: { site: Site; latest: CvVersion; onBack: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [access, setAccess] = useState<boolean>();

  useEffect(() => {
    hasAccess(site.host).then(setAccess);
  }, [site.host]);
  const status = siteStatus(site.version, latest.v);

  return (
    <>
      <BackHeader title={site.name} onBack={onBack} />
      <section className="px-4 py-4">
        <p className={`font-mono text-[13px] ${status.behind ? "text-stamp" : "text-muted"}`}>{status.text}</p>
        {site.updatedAt && (
          <p className="mt-1 font-mono text-xs text-muted">last updated {shortDate(site.updatedAt)}</p>
        )}
        <p className="mt-4 text-xs font-medium text-muted">Upload page</p>
        <p className="mt-1 font-mono text-xs break-all">{site.url}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant={status.behind ? "stamp" : "ghost"} onClick={() => openAndClose(site.url)}>
            Open upload page
          </Button>
          {status.behind && <Button onClick={() => markSaved(site.id, latest.v)}>It already has v{latest.v}</Button>}
        </div>
      </section>

      {access !== undefined && (
        <section className="border-t border-line px-4 py-4">
          {access ? (
            <p className="flex items-center gap-1.5 text-[13px]">
              <CheckIcon /> Update all can put your CV in on {site.host}
            </p>
          ) : (
            <>
              <p className="text-[13px] leading-snug text-muted">
                Kept isn't allowed on {site.host} yet, so Update all will skip it.
              </p>
              <Button className="mt-2.5" onClick={() => askAccess(site.host).then(setAccess)}>
                Allow Kept on {site.host}
              </Button>
            </>
          )}
        </section>
      )}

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
