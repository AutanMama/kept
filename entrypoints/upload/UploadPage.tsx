import { useRef, useState } from "react";
import { saveNewVersion, sitesItem, versionsItem, type CvVersion } from "@/lib/store";
import { fileSize, shortDate } from "@/lib/format";
import { useStored } from "@/lib/use-stored";
import { AlertIcon, DocIcon, Stamp } from "@/components/ui";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = ".pdf,.doc,.docx";
const OK_TYPE = /\.(pdf|docx?)$/i;

export default function UploadPage() {
  const versions = useStored(versionsItem);
  const sites = useStored(sitesItem);
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState<CvVersion | null>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  if (!versions || !sites) return null;
  const latest = versions.at(-1);

  async function take(file: File | undefined) {
    if (!file) return;
    if (!OK_TYPE.test(file.name)) return setError("Kept takes PDF or Word files (.pdf, .doc, .docx).");
    if (file.size > MAX_BYTES) return setError("That file is over 10 MB. Most job sites won't accept it.");
    setError("");
    setSaved(await saveNewVersion(file));
  }

  return (
    <main className="mx-auto max-w-[560px] px-4 py-14">
      <p className="text-lg font-bold tracking-[-0.02em]">Kept</p>

      {saved ? (
        <section className="mt-8 rounded-sm border border-line bg-paper p-8">
          <Stamp v={saved.v} />
          <h1 className="mt-5 text-[28px] leading-tight font-bold tracking-[-0.03em]">Saved as version {saved.v}</h1>
          <p className="mt-3 font-mono text-[13px] text-muted">
            {saved.name} · {fileSize(saved.size)} · {shortDate(saved.savedAt)}
          </p>
          <p className="mt-6 text-[15px] leading-relaxed">
            {sites.length > 0
              ? `${sites.length === 1 ? "Your 1 site is" : `All ${sites.length} of your sites are`} now behind. Open Kept on each site's upload page to put v${saved.v} in.`
              : "Next, open the page where a job site asks for your CV, then click Kept to add that site."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.close()}
              className="rounded-sm bg-stamp px-4 py-2.5 text-sm font-semibold text-on-stamp hover:brightness-95"
            >
              Close this tab
            </button>
            <button
              type="button"
              onClick={() => setSaved(null)}
              className="rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:border-ink"
            >
              Save another version
            </button>
          </div>
        </section>
      ) : (
        <section className="mt-8">
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em]">
            {latest ? "Save a new version of your CV" : "Start with your CV"}
          </h1>
          <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-muted">
            {latest
              ? `Your latest is v${latest.v}, saved ${shortDate(latest.savedAt)}. The file you choose becomes v${latest.v + 1}.`
              : "Kept gives each CV you save a version number, then shows which job sites still have an old one."}
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              take(e.dataTransfer.files[0]);
            }}
            className={`mt-8 flex flex-col items-center rounded-sm border-[1.5px] border-dashed bg-paper px-6 py-12 text-center transition-colors ${
              over ? "border-stamp bg-stamp-soft" : "border-line"
            }`}
          >
            <DocIcon />
            <p className="mt-4 text-[15px] font-semibold">Drop your CV here</p>
            <p className="mt-1 text-[13px] text-muted">or</p>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="mt-3 rounded-sm bg-stamp px-4 py-2.5 text-sm font-semibold text-on-stamp hover:brightness-95"
            >
              Choose a file
            </button>
            <p className="mt-5 font-mono text-xs text-muted">PDF or Word · up to 10 MB · stays in this browser</p>
            <input
              ref={input}
              type="file"
              accept={ACCEPT}
              hidden
              onChange={(e) => {
                take(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {error && (
            <p role="alert" className="mt-4 flex gap-2 text-sm text-error">
              <AlertIcon />
              {error}
            </p>
          )}
        </section>
      )}
    </main>
  );
}
