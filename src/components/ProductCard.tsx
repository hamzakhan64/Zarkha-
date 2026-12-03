"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart } from "lucide-react";
import type { ProductWithVariants } from "@/db/schema";
import { formatPkr } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";
import { useIsHydrated } from "@/lib/useIsHydrated";

interface ProductCardProps {
  product: ProductWithVariants;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const setQuickViewProduct = useShopStore((s) => s.setQuickViewProduct);

  const mounted = useIsHydrated();

  const isWishlisted = mounted && wishlistIds.includes(product.id);
  const totalStock = product.variants.reduce((sum, v) => sum + v.stockQty, 0);

  return (
    <article className="group flex flex-col bg-[#FFFFFF]">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F7F6F2] border border-[#E5E5E5]">
        <Link
          href={`/products/${product.slug}`}
          className="block w-full h-full relative"
          aria-label={product.title}
        >
          {/* Primary Image */}
          <img
            src={product.primaryImage}
            alt={product.title}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0"
          />
          {/* Secondary Crossfade Image */}
          <img
            src={product.secondaryImage}
            alt={`${product.title} alternate view`}
            loading="lazy"
            fetchPriority="low"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </Link>

        {/* Sold Out Tag */}
        {totalStock <= 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#111111] text-white px-2 py-1 text-[9px] font-medium uppercase tracking-[0.18em]">
            SOLD OUT
          </span>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.title} from wishlist`
              : `Add ${product.title} to wishlist`
          }
          className="absolute top-2.5 right-2.5 z-10 h-8 w-8 bg-[#FFFFFF]/90 border border-[#E5E5E5] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
        >
          <Heart
            className={`w-3.5 h-3.5 stroke-[1.5] ${
              isWishlisted ? "fill-current" : ""
            }`}
          />
        </button>

        {/* Quick View Trigger */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className="absolute inset-x-0 bottom-0 z-10 bg-[#FFFFFF]/95 border-t border-[#E5E5E5] py-2.5 px-3 flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#111111] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 hover:bg-[#111111] hover:text-white"
        >
          <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>QUICK VIEW</span>
        </button>
      </div>

      <div className="pt-3 pb-2 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E]">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-[#6E6E6E]">
            <span
              className="inline-block w-2.5 h-2.5 border border-[#E5E5E5]"
              style={{ backgroundColor: product.colorHex }}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{product.colorName}</span>
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="block text-xs sm:text-[13px] font-medium text-[#111111] hover:text-[#6E6E6E] transition-colors line-clamp-1"
        >
          {product.title}
        </Link>

        <div className="flex items-center gap-2 text-xs tabular-nums">
          <span className="font-medium text-[#111111]">
            {formatPkr(product.pricePkr)}
          </span>
          {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
            <span className="text-[#6E6E6E] line-through">
              {formatPkr(product.compareAtPkr)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
