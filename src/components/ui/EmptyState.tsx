import { Info } from "lucide-react";

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-dashed border-stone-300 bg-stone-50 p-6 text-center">
      <Info className="mb-2 h-5 w-5 text-stone-500" aria-hidden="true" />
      <p className="text-sm font-medium text-stone-900">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-stone-600">{description}</p>}
    </div>
  );
}
