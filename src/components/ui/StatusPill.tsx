import { cn } from "@/lib/cn";

export function StatusPill({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2 text-xs font-medium",
        normalized === "success" && "border-emerald-300 bg-emerald-50 text-emerald-800",
        normalized === "failed" && "border-red-300 bg-red-50 text-red-800",
        normalized === "pending" && "border-amber-300 bg-amber-50 text-amber-800",
        !["success", "failed", "pending"].includes(normalized) &&
          "border-stone-300 bg-stone-100 text-stone-700"
      )}
    >
      {status}
    </span>
  );
}
