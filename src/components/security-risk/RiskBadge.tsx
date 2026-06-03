import { cn } from "@/lib/cn";
import type { RiskLevel } from "@/types/security-risk";

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2 text-xs font-medium",
        level === "Low" && "border-emerald-300 bg-emerald-50 text-emerald-800",
        level === "Medium" && "border-amber-300 bg-amber-50 text-amber-800",
        level === "High" && "border-red-300 bg-red-50 text-red-800"
      )}
    >
      {level} Risk
    </span>
  );
}