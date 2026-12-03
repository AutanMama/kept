import { useRef, useState, type ReactNode } from "react";
import { browser } from "#imports";
import { saveNewVersion, sitesItem, versionsItem, type CvVersion } from "@/lib/store";
import { fileSize, shortDate } from "@/lib/format";
import type { Message } from "@/lib/messages";
import { useStored } from "@/lib/use-stored";
import { AlertIcon, DocIcon, Stamp, ThemeButton } from "@/components/ui";
import SitePicker from "./SitePicker";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = ".pdf,.doc,.docx";
const OK_TYPE = /\.(pdf|docx?)$/i;

type Step = "pick" | "saved" | "sites" | "added" | "started";

const primary =
  "rounded-sm bg-stamp px-4 py-2.5 text-sm font-semibold text-on-stamp hover:brightness-95 disabled:opacity-40";
const secondary = "rounded-sm border border-line px-4 py-2.5 text-sm font-semibold hover:border-ink";

/** Full-tab page for saving the CV and choosing sites. File pickers close extension popups, so this lives in a tab. */
export default function UploadPage() {
  const versions = useStored(versionsItem);
  const sites = useStored(sitesItem);
  const [step, setStep] = useState<Step>(location.hash === "#sites" ? "sites" : "pick");
  const [saved, setSaved] = useState<CvVersion | null>(null);
  const [addedCount, setAddedCount] = useState(0);

  if (!versions || !sites) return null;
  const latest = versions.at(-1);
  const behind = latest ? sites.filter((s) => s.version !== latest.v).length : 0;

  function updateAll() {
    browser.runtime.sendMessage({ type: "update-all" } satisfies Message);
    setStep("started");
  }

  async function onSaved(cv: CvVersion) {
    setSaved(cv);
    setStep(sites!.length === 0 ? "sites" : "saved");
  }

  return (
    <main className="mx-auto max-w-[560px] px-4 py-14">
      <div className="flex items-center justify-between">
        <p className="text-lg font-bold tracking-[-0.02em]">Kept</p>
        <ThemeButton />
      </div>

      {step === "pick" && <Picker latest={latest} onSaved={onSaved} />}

      {step === "saved" && saved && (
        <Card>
          <Stamp v={saved.v} />
          <Title>Saved as version {saved.v}</Title>
          <Meta cv={saved} />
          <p className="mt-6 text-[15px] leading-relaxed">
            {behind === 1 ? "1 site is" : `${behind} sites are`} now behind. Kept can open them and put v{saved.v} in
            for you.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className={primary} onClick={updateAll}>
              Update all {behind} now
            </button>
            <button type="button" className={secondary} onClick={() => window.close()}>
              Later
            </button>
          </div>
        </Card>
      )}

      {step === "sites" && (
        <section className="mt-8">
          {saved && (
            <p className="mb-6 flex items-center gap-2.5 text-[13px] text-muted">
              <Stamp v={saved.v} small /> {saved.name} saved
            </p>
          )}
          <Title>Where do you keep your CV?</Title>
          <p className="mt-3 mb-7 max-w-[460px] text-[15px] leading-relaxed text-muted">
            Tick the job sites you use. Kept will keep each one up to date.
          </p>
          <SitePicker
            sites={sites}
            onAdded={(count) => {
              setAddedCount(count);
              setStep(latest ? "added" : "pick");
            }}
          />
          {sites.length > 0 && (
            <button type="button" className={`${secondary} mt-3`} onClick={() => window.close()}>
              Close
            </button>
          )}
        </section>
      )}

      {step === "added" && latest && (
        <Card>
          <Title>{addedCount === 1 ? "1 site added" : `${addedCount} sites added`}</Title>
          <p className="mt-4 text-[15px] leading-relaxed">
            {behind === 1 ? "1 site doesn't" : `${behind} sites don't`} have v{latest.v} yet. Kept can open them and put
            it in for you.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {behind > 0 && (
              <button type="button" className={primary} onClick={updateAll}>
                Update all {behind} now
              </button>
            )}
            <button type="button" className={secondary} onClick={() => window.close()}>
              Later
            </button>
          </div>
        </Card>
      )}

      {step === "started" && (
        <Card>
          <Title>Kept is opening your sites</Title>
          <p className="mt-4 text-[15px] leading-relaxed">
            Each site opens in a new tab and Kept puts your CV in the upload box. Click{" "}
            <span className="font-semibold">Kept</span> in your toolbar to see how each one went.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Some sites save straight away. On the others, press save.
          </p>
          <button type="button" className={`${primary} mt-7`} onClick={() => window.close()}>
            Close this tab
          </button>
        </Card>
      )}
    </main>
  );
}

function Picker({ latest, onSaved }: { latest: CvVersion | undefined; onSaved: (cv: CvVersion) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  async function take(file: File | undefined) {
    if (!file) return;
    if (!OK_TYPE.test(file.name)) return setError("Kept takes PDF or Word files (.pdf, .doc, .docx).");
    if (file.size > MAX_BYTES) return setError("That file is over 10 MB. Most job sites won't accept it.");
    setError("");
    onSaved(await saveNewVersion(file));
  }

  return (
    <section className="mt-8">
      <Title>{latest ? "Save a new version of your CV" : "Start with your CV"}</Title>
      <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-muted">
        {latest
          ? `Your latest is v${latest.v}, saved ${shortDate(latest.savedAt)}. The file you choose becomes v${latest.v + 1}.`
          : "Kept gives each CV you save a version number, then puts the newest one on every job site you use."}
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
        <button type="button" onClick={() => input.current?.click()} className={`${primary} mt-3`}>
          Choose a file
        </button>
        <p className="mt-5 text-xs text-muted">PDF or Word · up to 10 MB · stays in this browser</p>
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
  );
}

const Card = ({ children }: { children: ReactNode }) => (
  <section className="mt-8 rounded-sm border border-line bg-paper p-8">{children}</section>
);
const Title = ({ children }: { children: ReactNode }) => (
  <h1 className="mt-5 text-[28px] leading-tight font-bold tracking-[-0.03em] first:mt-0">{children}</h1>
);
const Meta = ({ cv }: { cv: CvVersion }) => (
  <p className="mt-3 text-[13px] text-muted">
    {cv.name} · {fileSize(cv.size)} · {shortDate(cv.savedAt)}
  </p>
);
