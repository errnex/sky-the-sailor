import { EmptyState as BaseEmptyState } from "@/components/ui/EmptyState";

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return <BaseEmptyState title={title} description={description} />;
}