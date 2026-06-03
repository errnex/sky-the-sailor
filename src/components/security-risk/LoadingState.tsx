import { Panel } from "@/components/ui/Panel";

export function LoadingState() {
  return (
    <Panel>
      <div className="space-y-3">
        <div className="h-4 w-48 rounded bg-stone-200" />
        <div className="h-4 w-full max-w-2xl rounded bg-stone-200" />
        <div className="h-32 rounded bg-stone-100" />
      </div>
    </Panel>
  );
}