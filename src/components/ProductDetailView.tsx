"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Heart, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import type { ProductWithVariants } from "@/db/schema";
import { formatPkr } from "@/lib/format";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import { useShopStore } from "@/store/useShopStore";
import { useIsHydrated } from "@/lib/useIsHydrated";
import { ProductCard } from "./ProductCard";

interface ProductDetailViewProps {
  product: ProductWithVariants;
  related: ProductWithVariants[];
}

export function ProductDetailView({
  product,
  related,
}: ProductDetailViewProps) {
  const addToBag = useShopStore((s) => s.addToBag);
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);

  const firstAvailable =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];

  const [selectedSize, setSelectedSize] = useState<string>(
    firstAvailable?.sizeLabel ?? ""
  );
  const [activeImage, setActiveImage] = useState<string>(product.primaryImage);
  const [openAccordion, setOpenAccordion] = useState<"care" | "shipping" | null>(
    "care"
  );
  const mounted = useIsHydrated();

  const activeVariant = product.variants.find(
    (v) => v.sizeLabel === selectedSize
  );
  const isWishlisted = mounted && wishlistIds.includes(product.id);

  const whatsappDirectUrl = buildWhatsAppOrderUrl([
    {
      title: product.title,
      sizeLabel: selectedSize || "Standard",
      qty: 1,
      unitPricePkr: product.pricePkr,
    },
  ]);

  const isShawl = product.category === "SHAWLS";
  const careText = isShawl
    ? "Dry clean recommended to preserve wool-blend fibers and metallic zari selvedge. Store folded in a breathable cotton garment bag away from direct moisture."
    : product.category === "SUEDE LOAFERS"
    ? "Brush lightly with a soft suede crepe brush after wear. Avoid prolonged water exposure and insert cedar shoe trees to maintain the unstructured toe profile."
    : "Wipe with a soft dry cloth after each wear. Condition full-grain calfskin quarterly with neutral leather cream and store in dust bags.";

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]"
      >
        <Link href="/" className="hover:text-[#111111]">
          HOME
        </Link>
        <span>/</span>
        <Link
          href={`/?category=${encodeURIComponent(product.category)}#catalog`}
          className="hover:text-[#111111]"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#111111] truncate">{product.title}</span>
      </nav>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: 3:4 Gallery */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="order-2 sm:order-1 sm:col-span-2 flex sm:flex-col gap-3">
            {[product.primaryImage, product.secondaryImage].map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveImage(img)}
                aria-label={`View image ${i + 1}`}
                className={`w-20 sm:w-full aspect-[3/4] bg-[#F7F6F2] border overflow-hidden transition-colors ${
                  activeImage === img ? "border-[#111111]" : "border-[#E5E5E5]"
                }`}
              >
                <img
                  src={img}
                  alt={`${product.title} thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="order-1 sm:order-2 sm:col-span-10 aspect-[3/4] bg-[#F7F6F2] border border-[#E5E5E5] overflow-hidden">
            <img
              src={activeImage}
              alt={product.title}
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-2 pb-5 border-b border-[#E5E5E5]">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#6E6E6E]">
              {product.category}
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#111111] leading-snug">
              {product.title}
            </h1>
            <div className="flex items-center gap-3 pt-1 tabular-nums">
              <span className="text-lg font-medium text-[#111111]">
                {formatPkr(product.pricePkr)}
              </span>
              {product.compareAtPkr &&
                product.compareAtPkr > product.pricePkr && (
                  <span className="text-sm text-[#6E6E6E] line-through">
                    {formatPkr(product.compareAtPkr)}
                  </span>
                )}
            </div>
          </div>

          {/* Color */}
          <div className="flex items-center gap-2.5 text-xs">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
              COLOR:
            </span>
            <span
              className="inline-block w-3.5 h-3.5 border border-[#E5E5E5]"
              style={{ backgroundColor: product.colorHex }}
            />
            <span className="font-medium text-[#111111]">
              {product.colorName}
            </span>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
              <span className="font-medium text-[#111111]">
                {isShawl ? "DIMENSIONS" : "EU SIZE (40–44)"}
              </span>
              <span className="text-[#6E6E6E]">
                {activeVariant
                  ? activeVariant.stockQty > 0
                    ? activeVariant.stockQty <= 3
                      ? `LOW STOCK (${activeVariant.stockQty} LEFT)`
                      : `IN STOCK (${activeVariant.stockQty} AVAILABLE)`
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
                    className={`min-w-[54px] px-4 py-2.5 text-xs uppercase tracking-[0.16em] border transition-colors ${
                      outOfStock
                        ? "border-[#E5E5E5] bg-[#F7F6F2] text-[#6E6E6E]/40 line-through cursor-not-allowed"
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

          {/* Primary CTAs */}
          <div className="space-y-2.5 pt-2">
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
                }}
                className="flex-1 bg-[#111111] text-white py-4 px-6 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] disabled:bg-[#E5E5E5] disabled:text-[#6E6E6E] transition-colors"
              >
                {activeVariant && activeVariant.stockQty > 0
                  ? "ADD TO BAG"
                  : "SOLD OUT"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-14 border border-[#E5E5E5] flex items-center justify-center text-[#111111] hover:border-[#111111] transition-colors"
              >
                <Heart
                  className={`w-4 h-4 stroke-[1.5] ${
                    isWishlisted ? "fill-current" : ""
                  }`}
                />
              </button>
            </div>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full border border-[#111111] bg-[#FFFFFF] text-[#111111] py-3.5 px-6 flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] hover:bg-[#F7F6F2] transition-colors"
            >
              <MessageCircle className="w-4 h-4 stroke-[1.5]" />
              <span>DIRECT WHATSAPP ORDER</span>
            </a>
          </div>

          <p className="text-xs leading-relaxed text-[#6E6E6E] pt-2">
            {product.description}
          </p>

          {/* Care & Shipping Accordions */}
          <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5]">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "care" ? null : "care")
                }
                className="w-full py-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em] text-[#111111]"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
                  {isShawl ? "FABRIC & WEAVE CARE" : "LEATHER & SOLE CARE"}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openAccordion === "care" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "care" && (
                <p className="pb-4 text-xs leading-relaxed text-[#6E6E6E]">
                  {careText}
                </p>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(
                    openAccordion === "shipping" ? null : "shipping"
                  )
                }
                className="w-full py-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em] text-[#111111]"
              >
                <span className="flex items-center gap-2">
                  <Truck className="w-4 h-4 stroke-[1.5]" />
                  NATIONWIDE COD & SHIPPING
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openAccordion === "shipping" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "shipping" && (
                <p className="pb-4 text-xs leading-relaxed text-[#6E6E6E]">
                  Dispatched within 24 hours across Pakistan. Free shipping on
                  orders above Rs. 5,000; flat Rs. 250 below threshold. Pay via
                  Cash on Delivery or confirm directly on WhatsApp.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E5E5E5]">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-serif text-xl sm:text-2xl text-[#111111]">
              Complementary Pieces
            </h2>
            <Link
              href={`/?category=${encodeURIComponent(product.category)}#catalog`}
              className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#111111] underline"
            >
              VIEW ALL
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
