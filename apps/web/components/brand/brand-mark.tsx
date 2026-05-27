import Link from "next/link";

import { cn } from "~/lib/utils";

interface BrandMarkProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandMark({ href = "/", compact = false, className }: BrandMarkProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="relative flex size-10 items-center justify-center rounded-2xl border border-white/15 bg-foreground text-sm font-bold text-background shadow-lg shadow-black/10">
        AF
        <span className="absolute -right-1 -top-1 size-3 rounded-full bg-emerald-400 ring-4 ring-background" />
      </span>
      {!compact ? <span className="text-lg font-semibold tracking-tight">AbhiForm</span> : null}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex rounded-2xl outline-none transition hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring">
      {content}
    </Link>
  );
}
