import type { ButtonHTMLAttributes, ReactNode } from "react";

/** The Kept mark: a version number in an outlined box, like a rubber stamp. */
export function Stamp({ v, muted = false, small = false }: { v: number; muted?: boolean; small?: boolean }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-sm border-[1.5px] font-mono font-medium leading-none ${
        small ? "px-1 py-0.5 text-xs" : "px-1.5 py-1 text-[13px]"
      } ${muted ? "border-line text-muted" : "border-stamp text-stamp"}`}
    >
      v{v}
    </span>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "stamp" | "ghost" | "plain" | "danger" | "danger-plain";
};

export function Button({ variant = "ghost", className = "", ...props }: ButtonProps) {
  const look = {
    stamp: "bg-stamp text-on-stamp hover:brightness-95",
    ghost: "border border-line text-ink hover:border-ink",
    plain: "text-muted hover:text-ink",
    danger: "border border-error text-error hover:bg-stamp-soft",
    "danger-plain": "text-error hover:underline",
  }[variant];
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[13px] font-semibold transition-colors disabled:cursor-default disabled:opacity-50 ${look} ${className}`}
      {...props}
    />
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-4 pt-4 pb-2 font-mono text-xs font-medium tracking-[0.08em] text-muted uppercase">{children}</p>
  );
}

export function Header({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <header className="flex min-h-[54px] items-center justify-between gap-3 border-b border-line px-4 py-2.5">
      {left}
      {right}
    </header>
  );
}

export function Wordmark() {
  return <span className="text-lg font-bold tracking-[-0.02em]">Kept</span>;
}

export function DocIcon() {
  return (
    <svg width="30" height="38" viewBox="0 0 30 38" fill="none" aria-hidden className="shrink-0 text-ink">
      <path d="M1 3a2 2 0 0 1 2-2h17l9 9v25a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 1v9h9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 17h16M7 21.5h16M7 26h10" stroke="currentColor" strokeWidth="1.5" opacity=".45" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="m2.5 7.5 3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
    </svg>
  );
}

export function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-0.5 shrink-0">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.5M8 11v.5" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function BackHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <Header
      left={
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="plain" className="-ml-2 px-2" onClick={onBack} aria-label="Back">
            <BackIcon />
          </Button>
          <h1 className="truncate text-base font-semibold">{title}</h1>
        </div>
      }
    />
  );
}

export function Footer() {
  return <p className="border-t border-line px-4 py-3 font-mono text-xs text-muted">Nothing leaves your browser.</p>;
}
