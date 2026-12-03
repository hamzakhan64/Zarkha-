"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ProductWithVariants } from "@/db/schema";

export interface BagItem {
  productId: number;
  slug: string;
  title: string;
  category: string;
  pricePkr: number;
  colorName: string;
  image: string;
  sizeLabel: string;
  qty: number;
  maxStock: number;
}

interface ShopState {
  bagItems: BagItem[];
  wishlistIds: number[];
  isBagOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: ProductWithVariants | null;

  addToBag: (item: Omit<BagItem, "qty"> & { qty?: number }) => void;
  updateBagQty: (productId: number, sizeLabel: string, qty: number) => void;
  removeFromBag: (productId: number, sizeLabel: string) => void;
  clearBag: () => void;
  toggleWishlist: (productId: number) => void;

  openBag: () => void;
  closeBag: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setQuickViewProduct: (product: ProductWithVariants | null) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      bagItems: [],
      wishlistIds: [],
      isBagOpen: false,
      isWishlistOpen: false,
      isSearchOpen: false,
      quickViewProduct: null,

      addToBag: (incoming) =>
        set((state) => {
          const addQty = Math.max(1, incoming.qty ?? 1);
          const idx = state.bagItems.findIndex(
            (i) =>
              i.productId === incoming.productId &&
              i.sizeLabel === incoming.sizeLabel
          );

          if (idx >= 0) {
            const next = [...state.bagItems];
            const existing = next[idx];
            const cappedQty = Math.min(
              incoming.maxStock,
              existing.qty + addQty
            );
            next[idx] = {
              ...existing,
              pricePkr: incoming.pricePkr,
              maxStock: incoming.maxStock,
              qty: Math.max(1, cappedQty),
            };
            return { bagItems: next, isBagOpen: true };
          }

          return {
            bagItems: [
              ...state.bagItems,
              {
                ...incoming,
                qty: Math.min(incoming.maxStock, addQty),
              },
            ],
            isBagOpen: true,
          };
        }),

      updateBagQty: (productId, sizeLabel, qty) =>
        set((state) => {
          if (qty <= 0) {
            return {
              bagItems: state.bagItems.filter(
                (i) => !(i.productId === productId && i.sizeLabel === sizeLabel)
              ),
            };
          }
          return {
            bagItems: state.bagItems.map((i) =>
              i.productId === productId && i.sizeLabel === sizeLabel
                ? { ...i, qty: Math.min(i.maxStock, qty) }
                : i
            ),
          };
        }),

      removeFromBag: (productId, sizeLabel) =>
        set((state) => ({
          bagItems: state.bagItems.filter(
            (i) => !(i.productId === productId && i.sizeLabel === sizeLabel)
          ),
        })),

      clearBag: () => set({ bagItems: [] }),

      toggleWishlist: (productId) =>
        set((state) => {
          const exists = state.wishlistIds.includes(productId);
          return {
            wishlistIds: exists
              ? state.wishlistIds.filter((id) => id !== productId)
              : [...state.wishlistIds, productId],
          };
        }),

      openBag: () =>
        set({ isBagOpen: true, isWishlistOpen: false, isSearchOpen: false }),
      closeBag: () => set({ isBagOpen: false }),
      openWishlist: () =>
        set({ isWishlistOpen: true, isBagOpen: false, isSearchOpen: false }),
      closeWishlist: () => set({ isWishlistOpen: false }),
      openSearch: () =>
        set({ isSearchOpen: true, isBagOpen: false, isWishlistOpen: false }),
      closeSearch: () => set({ isSearchOpen: false }),
      setQuickViewProduct: (product) => set({ quickViewProduct: product }),
    }),
    {
      name: "zarkhaa-store-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bagItems: state.bagItems,
        wishlistIds: state.wishlistIds,
      }),
    }
  )
);
