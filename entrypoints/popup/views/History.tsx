import { useEffect, useState } from "react";
import { BackHeader, Stamp } from "@/components/ui";
import { fileSize, shortDate } from "@/lib/format";
import { getFile, type CvVersion } from "@/lib/store";

export default function History({ versions, onBack }: { versions: CvVersion[]; onBack: () => void }) {
  const [kept, setKept] = useState<Set<number>>(new Set());
  const latest = versions.at(-1)?.v;

  useEffect(() => {
    Promise.all(versions.map(async (cv) => ((await getFile(cv.v)) ? cv.v : null))).then((list) =>
      setKept(new Set(list.filter((v): v is number => v !== null))),
    );
  }, [versions]);

  async function download(cv: CvVersion) {
    const data = await getFile(cv.v);
    if (!data) return;
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([bytes], { type: cv.type }));
    link.download = cv.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <>
      <BackHeader title="Versions" onBack={onBack} />
      <ul className="max-h-[440px] overflow-y-auto">
        {[...versions].reverse().map((cv) => (
          <li key={cv.v} className="flex items-center gap-3 border-b border-line px-4 py-3">
            <Stamp v={cv.v} muted={cv.v !== latest} small />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{cv.name}</p>
              <p className="mt-0.5 font-mono text-xs text-muted">
                {shortDate(cv.savedAt)} · {fileSize(cv.size)}
              </p>
            </div>
            {kept.has(cv.v) ? (
              <button
                type="button"
                onClick={() => download(cv)}
                className="text-[13px] font-semibold underline-offset-2 hover:underline"
              >
                Download
              </button>
            ) : (
              <span className="font-mono text-xs text-muted">file removed</span>
            )}
          </li>
        ))}
      </ul>
      <p className="px-4 py-3 text-xs leading-snug text-muted">
        Kept stores the last 5 files. Older versions keep their record.
      </p>
    </>
  );
}
