import Link from "next/link";
import { cn } from "@/lib/utils";

export function Monogram({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-sm font-black tracking-tighter text-white",
        className
      )}
    >
      JE
    </span>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Monogram />
      <span
        className={cn(
          "text-lg font-black tracking-tight",
          light ? "text-white" : "text-brand"
        )}
      >
        JE&nbsp;WEAR
      </span>
    </Link>
  );
}
