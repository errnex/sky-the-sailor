import { EmptyState } from "@/components/wallet-journey/EmptyState";

export function ErrorState({ message }: { message: string }) {
  return <EmptyState title="Wallet Journey could not be generated." description={message} />;
}