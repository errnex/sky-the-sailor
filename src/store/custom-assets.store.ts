import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CustomAsset, HexAddress } from "@/types";

type CustomAssetsState = {
  assets: CustomAsset[];
  addAsset: (asset: Omit<CustomAsset, "id" | "createdAt">) => void;
  removeAsset: (id: string) => void;
};

export const useCustomAssetsStore = create<CustomAssetsState>()(
  persist(
    (set) => ({
      assets: [],
      addAsset: (asset) =>
        set((state) => {
          const exists = state.assets.some(
            (item) =>
              item.kind === asset.kind &&
              item.chainId === asset.chainId &&
              item.contractAddress.toLowerCase() === asset.contractAddress.toLowerCase()
          );
          if (exists) return state;
          return {
            assets: [
              ...state.assets,
              {
                ...asset,
                contractAddress: asset.contractAddress.toLowerCase() as HexAddress,
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString()
              }
            ]
          };
        }),
      removeAsset: (id) =>
        set((state) => ({
          assets: state.assets.filter((asset) => asset.id !== id)
        }))
    }),
    {
      name: "sailor-custom-assets",
      storage: createJSONStorage(() => localStorage)
    }
  )
);
