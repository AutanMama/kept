export type PutResult = { ok: true; how: "input" | "drop" } | { ok: false };

/**
 * Runs inside the job site's page (injected with scripting.executeScript),
 * so it must not use anything from outside this function.
 *
 * It finds the page's file upload box and puts the CV in it, the same as if
 * the user had picked the file themselves. It never presses save.
 */
export function putFileInPage(base64: string, name: string, type: string): PutResult {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const file = new File([bytes], name, { type });
  const transfer = () => {
    const dt = new DataTransfer();
    dt.items.add(file);
    return dt;
  };

  const takesCv = (input: HTMLInputElement) => {
    const accept = input.accept.toLowerCase();
    return !accept || /pdf|\.doc|application\/|\*/.test(accept);
  };
  const input = Array.from(document.querySelectorAll<HTMLInputElement>('input[type="file"]')).find(
    (el) => !el.disabled && takesCv(el),
  );
  if (input) {
    input.files = transfer().files;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, how: "input" };
  }

  // Some sites only have a drop area until you click it.
  const zone = Array.from(
    document.querySelectorAll<HTMLElement>('[class*="drop" i], [class*="upload" i], [data-testid*="upload" i]'),
  ).find((el) => el.getClientRects().length > 0);
  if (zone) {
    const dt = transfer();
    for (const kind of ["dragenter", "dragover", "drop"]) {
      zone.dispatchEvent(new DragEvent(kind, { bubbles: true, cancelable: true, dataTransfer: dt }));
    }
    return { ok: true, how: "drop" };
  }

  return { ok: false };
}
