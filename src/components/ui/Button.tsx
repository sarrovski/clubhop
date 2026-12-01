import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "tinted" | "outline" | "plain";

const base =
  "inline-flex min-h-tap items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink-hover active:bg-ink-hover",
  secondary: "bg-surface text-ink hover:bg-surface-strong active:bg-surface-strong",
  /** Translucent gray for use on glass surfaces. */
  tinted: "bg-black/5 text-ink hover:bg-black/10 active:bg-black/10",
  /** White with a hairline, for use on gray surfaces. */
  outline: "bg-white text-ink ring-1 ring-black/15 hover:bg-surface-strong active:bg-surface-strong",
  plain: "bg-transparent text-ink underline underline-offset-4 hover:bg-surface",
};

export function buttonClass(variant: Variant = "primary", block = false, extra = ""): string {
  return [base, variants[variant], block ? "w-full h-14" : "", extra].filter(Boolean).join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  block?: boolean;
}

export function Button({ variant = "primary", block, className = "", type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, block, className)} {...rest} />;
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  block?: boolean;
  external?: boolean;
}

export function ButtonLink({ variant = "primary", block, external, className = "", ...rest }: ButtonLinkProps) {
  const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a className={buttonClass(variant, block, className)} {...ext} {...rest} />;
}
