import { Panel } from "@/components/ui/Panel";

export function LoadingState() {
  return (
    <Panel>
      <div className="space-y-4">
        <div className="h-4 w-56 rounded bg-stone-200" />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="h-24 rounded bg-stone-100" />
          <div className="h-24 rounded bg-stone-100" />
          <div className="h-24 rounded bg-stone-100" />
        </div>
        <div className="h-72 rounded-lg bg-stone-100" />
      </div>
    </Panel>
  );
}