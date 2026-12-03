"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import type { ProductWithVariants } from "@/db/schema";
import { formatPkr } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";

function QuickViewContent({
  product,
  onClose,
}: {
  product: ProductWithVariants;
  onClose: () => void;
}) {
  const addToBag = useShopStore((s) => s.addToBag);
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);

  const firstAvailable =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];

  const [selectedSize, setSelectedSize] = useState<string>(
    firstAvailable?.sizeLabel ?? ""
  );
  const [activeImage, setActiveImage] = useState<string>(product.primaryImage);

  const activeVariant = product.variants.find(
    (v) => v.sizeLabel === selectedSize
  );
  const isWishlisted = wishlistIds.includes(product.id);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2">
      {/* Left: 3:4 Image + Thumbnail Toggle */}
      <div className="bg-[#F7F6F2] border-b md:border-b-0 md:border-r border-[#E5E5E5] flex flex-col">
        <div className="aspect-[3/4] w-full overflow-hidden">
          <img
            src={activeImage || product.primaryImage}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="grid grid-cols-2 border-t border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => setActiveImage(product.primaryImage)}
            className={`py-2 text-[10px] uppercase tracking-[0.18em] border-r border-[#E5E5E5] ${
              activeImage === product.primaryImage
                ? "bg-[#111111] text-white"
                : "bg-[#FFFFFF] text-[#6E6E6E]"
            }`}
          >
            FRONT VIEW
          </button>
          <button
            type="button"
            onClick={() => setActiveImage(product.secondaryImage)}
            className={`py-2 text-[10px] uppercase tracking-[0.18em] ${
              activeImage === product.secondaryImage
                ? "bg-[#111111] text-white"
                : "bg-[#FFFFFF] text-[#6E6E6E]"
            }`}
          >
            ALTERNATE VIEW
          </button>
        </div>
      </div>

      {/* Right: Details & Size Selector */}
      <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                {product.category} · {product.colorName}
              </p>
              <h1
                id="quick-view-title"
                className="font-serif text-xl sm:text-2xl text-[#111111] leading-snug"
              >
                {product.title}
              </h1>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              autoFocus
              className="p-1.5 border border-[#E5E5E5] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
            >
              <X className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>

          <div className="flex items-center gap-3 tabular-nums">
            <span className="text-base font-medium text-[#111111]">
              {formatPkr(product.pricePkr)}
            </span>
            {product.compareAtPkr &&
              product.compareAtPkr > product.pricePkr && (
                <span className="text-sm text-[#6E6E6E] line-through">
                  {formatPkr(product.compareAtPkr)}
                </span>
              )}
          </div>

          <p className="text-xs leading-relaxed text-[#6E6E6E]">
            {product.description}
          </p>

          {/* Size Selection */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
              <span className="text-[#111111] font-medium">SELECT SIZE</span>
              <span className="text-[#6E6E6E]">
                {activeVariant
                  ? activeVariant.stockQty > 0
                    ? `${activeVariant.stockQty} IN STOCK`
                    : "OUT OF STOCK"
                  : ""}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.sizeLabel === selectedSize;
                const outOfStock = variant.stockQty <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(variant.sizeLabel)}
                    className={`min-w-[48px] px-3 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                      outOfStock
                        ? "border-[#E5E5E5] text-[#6E6E6E]/40 bg-[#F7F6F2] line-through cursor-not-allowed"
                        : isSelected
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E5E5] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
                    }`}
                  >
                    {variant.sizeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#E5E5E5]">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!activeVariant || activeVariant.stockQty <= 0}
              onClick={() => {
                if (!activeVariant || activeVariant.stockQty <= 0) return;
                addToBag({
                  productId: product.id,
                  slug: product.slug,
                  title: product.title,
                  category: product.category,
                  pricePkr: product.pricePkr,
                  colorName: product.colorName,
                  image: product.primaryImage,
                  sizeLabel: activeVariant.sizeLabel,
                  maxStock: activeVariant.stockQty,
                  qty: 1,
                });
                onClose();
              }}
              className="flex-1 bg-[#111111] text-white py-3.5 px-5 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] disabled:bg-[#E5E5E5] disabled:text-[#6E6E6E] transition-colors"
            >
              {activeVariant && activeVariant.stockQty > 0
                ? "ADD TO BAG"
                : "OUT OF STOCK"}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className="w-12 border border-[#E5E5E5] flex items-center justify-center text-[#111111] hover:border-[#111111] transition-colors"
            >
              <Heart
                className={`w-4 h-4 stroke-[1.5] ${
                  isWishlisted ? "fill-current" : ""
                }`}
              />
            </button>
          </div>

          <Link
            href={`/products/${product.slug}`}
            onClick={onClose}
            className="block w-full text-center border border-[#E5E5E5] py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#111111] hover:border-[#111111] transition-colors"
          >
            VIEW FULL DETAILS
          </Link>
        </div>
      </div>
    </div>
  );
}

export function QuickViewModal() {
  const product = useShopStore((s) => s.quickViewProduct);
  const setQuickViewProduct = useShopStore((s) => s.setQuickViewProduct);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (product && !dialog.open) {
      dialog.showModal();
    } else if (!product && dialog.open) {
      dialog.close();
    }
  }, [product]);

  function handleClose() {
    setQuickViewProduct(null);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quick-view-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) handleClose();
      }}
      className="m-auto w-[calc(100%-24px)] max-w-[820px] bg-[#FFFFFF] border border-[#E5E5E5] p-0 text-[#111111]"
    >
      {product && (
        <QuickViewContent
          key={product.id}
          product={product}
          onClose={handleClose}
        />
      )}
    </dialog>
  );
}
