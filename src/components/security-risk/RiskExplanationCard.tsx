import { Panel } from "@/components/ui/Panel";

export function RiskExplanationCard({ explanation }: { explanation: string }) {
  return (
    <Panel title="Risk Explanation">
      <p className="text-sm leading-6 text-stone-700">{explanation}</p>
    </Panel>
  );
}