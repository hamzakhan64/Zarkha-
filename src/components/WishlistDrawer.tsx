"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Trash2, X } from "lucide-react";
import type { ProductWithVariants } from "@/db/schema";
import { formatPkr } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";

interface WishlistDrawerProps {
  products: ProductWithVariants[];
}

export function WishlistDrawer({ products }: WishlistDrawerProps) {
  const isOpen = useShopStore((s) => s.isWishlistOpen);
  const closeWishlist = useShopStore((s) => s.closeWishlist);
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addToBag = useShopStore((s) => s.addToBag);

  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="wishlist-drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        closeWishlist();
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        ) {
          closeWishlist();
        }
      }}
      className="ml-auto mr-0 my-0 h-full max-h-none w-full max-w-[420px] bg-[#FFFFFF] border-l border-[#E5E5E5] p-0 text-[#111111]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5E5E5]">
          <h1
            id="wishlist-drawer-title"
            className="text-xs font-medium uppercase tracking-[0.2em]"
          >
            SAVED WISHLIST ({savedProducts.length})
          </h1>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Close wishlist"
            autoFocus
            className="p-1 text-[#111111] hover:text-[#6E6E6E]"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#E5E5E5]">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-xs uppercase tracking-[0.18em] text-[#6E6E6E]">
                Your wishlist is empty
              </p>
              <button
                type="button"
                onClick={closeWishlist}
                className="border border-[#111111] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#111111] hover:text-white transition-colors"
              >
                EXPLORE COLLECTION
              </button>
            </div>
          ) : (
            savedProducts.map((item) => {
              const firstAvailable = item.variants.find((v) => v.stockQty > 0);
              return (
                <div key={item.id} className="py-4 flex gap-4">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeWishlist}
                    className="w-20 aspect-[3/4] bg-[#F7F6F2] border border-[#E5E5E5] shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.primaryImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E]">
                        {item.category}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeWishlist}
                        className="block text-xs font-medium text-[#111111] truncate"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs tabular-nums text-[#111111]">
                        {formatPkr(item.pricePkr)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2">
                      {firstAvailable ? (
                        <button
                          type="button"
                          onClick={() => {
                            addToBag({
                              productId: item.id,
                              slug: item.slug,
                              title: item.title,
                              category: item.category,
                              pricePkr: item.pricePkr,
                              colorName: item.colorName,
                              image: item.primaryImage,
                              sizeLabel: firstAvailable.sizeLabel,
                              maxStock: firstAvailable.stockQty,
                              qty: 1,
                            });
                            closeWishlist();
                          }}
                          className="bg-[#111111] text-white px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] hover:bg-[#333333] transition-colors"
                        >
                          ADD ({firstAvailable.sizeLabel})
                        </button>
                      ) : (
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E]">
                          OUT OF STOCK
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item.id)}
                        aria-label={`Remove ${item.title} from wishlist`}
                        className="p-1.5 text-[#6E6E6E] hover:text-[#111111]"
                      >
                        <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </dialog>
  );
}
