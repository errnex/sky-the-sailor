import { EmptyState } from "@/components/ui/EmptyState";

export function ErrorState({ message }: { message: string }) {
  return <EmptyState title="Security risk analysis failed." description={message} />;
}