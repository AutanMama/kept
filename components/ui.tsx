import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { isDark, toggleTheme } from "@/lib/theme";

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
  return <p className="px-4 pt-4 pb-2 text-[13px] font-semibold">{children}</p>;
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
  return <p className="border-t border-line px-4 py-3 text-xs text-muted">Nothing leaves your browser.</p>;
}

/** Switches between light and dark, and remembers the choice. */
export function ThemeButton() {
  const [dark, setDark] = useState(isDark);
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      onClick={() => {
        toggleTheme();
        setDark(isDark());
      }}
      className="grid size-[30px] place-items-center rounded-sm border border-line text-ink hover:border-ink"
    >
      {dark ? (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        </svg>
      ) : (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8" />
        </svg>
      )}
    </button>
  );
}
