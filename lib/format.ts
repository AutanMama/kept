const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(ms: number) {
  const d = new Date(ms);
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear() === new Date().getFullYear() ? "" : ` ${d.getFullYear()}`;
  return `${day} ${months[d.getMonth()]}${year}`;
}

export function fileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "has v9 · 3 behind", "has an older copy", "no CV yet" */
export function siteStatus(version: number | null, latest: number) {
  if (version === null) return { text: "no CV yet", behind: true };
  if (version === 0) return { text: "has an older copy", behind: true };
  const gap = latest - version;
  return { text: gap > 0 ? `has v${version} · ${gap} behind` : `has v${version}`, behind: gap > 0 };
}
