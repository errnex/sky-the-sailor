"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { apiRoutes } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { SelectInput, TextInput } from "@/components/ui/Form";
import { Panel } from "@/components/ui/Panel";
import { getChainName, supportedChains } from "@/config/chains";
import { useCustomAssetsStore } from "@/store/custom-assets.store";
import type { CustomAssetKind, HexAddress, NftHolding, TokenHolding } from "@/types";
import { formatCurrency } from "@/utils/format";
import { requiredAddress, requiredChain } from "@/utils/validators";

export function ImportAssetForm() {
  const { address, chainId } = useAccount();
  const [kind, setKind] = useState<CustomAssetKind>("token");
  const [contractAddress, setContractAddress] = useState("");
  const [assetChainId, setAssetChainId] = useState(String(chainId || 1));
  const [submitted, setSubmitted] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const assets = useCustomAssetsStore((state) => state.assets);
  const addAsset = useCustomAssetsStore((state) => state.addAsset);
  const removeAsset = useCustomAssetsStore((state) => state.removeAsset);

  const addressError = submitted ? requiredAddress(contractAddress) : "";
  const chainError = submitted ? requiredChain(assetChainId) : "";
  const canSubmit = !requiredAddress(contractAddress) && !requiredChain(assetChainId);

  const chainOptions = useMemo(
    () => supportedChains.map((chain) => ({ id: chain.id, name: getChainName(chain.id) })),
    []
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setImportError("");
    if (!canSubmit) return;
    if (!address) {
      setImportError("Connect wallet first.");
      return;
    }

    setIsImporting(true);
    try {
      const normalizedContract = contractAddress.trim().toLowerCase() as HexAddress;
      const normalizedChainId = Number(assetChainId);

      if (kind === "token") {
        const query = new URLSearchParams({
          owner: address,
          contractAddress: normalizedContract,
          chainId: String(normalizedChainId)
        });
        const payload = await fetchJson<{ token: TokenHolding }>(`${apiRoutes.customToken}?${query}`);
        addAsset({
          kind,
          contractAddress: normalizedContract,
          chainId: normalizedChainId,
          name: payload.token.name,
          symbol: payload.token.symbol,
          balance: payload.token.balance,
          usdValue: payload.token.usdValue
        });
      } else {
        const query = new URLSearchParams({
          owner: address,
          contractAddress: normalizedContract,
          chainId: String(normalizedChainId)
        });
        const payload = await fetchJson<{ nfts: NftHolding[] }>(`${apiRoutes.customNft}?${query}`);
        addAsset({
          kind,
          contractAddress: normalizedContract,
          chainId: normalizedChainId,
          name: payload.nfts[0]?.collectionName || "Custom NFT",
          symbol: "NFT",
          balance: String(payload.nfts.length),
          usdValue: null
        });
      }

      setContractAddress("");
      setSubmitted(false);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Import asset failed.");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <Panel title="Import Asset" description="Persist custom token or NFT contracts for this browser session.">
      <form className="grid gap-3 md:grid-cols-[160px_1fr_180px_auto]" onSubmit={handleSubmit}>
        <SelectInput label="Asset Type" value={kind} onChange={(event) => setKind(event.target.value as CustomAssetKind)}>
          <option value="token">Custom Token</option>
          <option value="nft">Custom NFT</option>
        </SelectInput>
        <TextInput
          label="Contract Address"
          value={contractAddress}
          onChange={(event) => setContractAddress(event.target.value)}
          placeholder="0x..."
          error={addressError}
        />
        <SelectInput label="Chain" value={assetChainId} onChange={(event) => setAssetChainId(event.target.value)} error={chainError}>
          {chainOptions.map((chain) => (
            <option key={chain.id} value={chain.id}>
              {chain.name}
            </option>
          ))}
        </SelectInput>
        <div className="flex items-end">
          <Button type="submit" className="w-full" disabled={isImporting}>
            <Plus className="h-4 w-4" />
            {isImporting ? "Checking" : "Add"}
          </Button>
        </div>
      </form>

      {importError && <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{importError}</p>}

      {assets.length > 0 && (
        <div className="mt-4 overflow-hidden rounded-md border border-stone-200">
          <table className="min-w-full divide-y divide-stone-200 text-sm">
            <thead className="bg-stone-100 text-left text-xs uppercase text-stone-600">
              <tr>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Symbol</th>
                <th className="px-3 py-2">Balance</th>
                <th className="px-3 py-2">USD Value</th>
                <th className="px-3 py-2">Chain</th>
                <th className="px-3 py-2" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td className="px-3 py-2 capitalize">{asset.kind}</td>
                  <td className="px-3 py-2">{asset.name || "-"}</td>
                  <td className="px-3 py-2">{asset.symbol || "-"}</td>
                  <td className="px-3 py-2">{asset.balance ?? "-"}</td>
                  <td className="px-3 py-2">{formatCurrency(asset.usdValue)}</td>
                  <td className="px-3 py-2">{getChainName(asset.chainId)}</td>
                  <td className="px-3 py-2 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAsset(asset.id)}
                      aria-label="Remove imported asset"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

async function fetchJson<T>(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Import asset failed.");
  return payload as T;
}
