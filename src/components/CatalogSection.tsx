"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import type { ProductWithVariants } from "@/db/schema";
import { ProductCard } from "./ProductCard";

interface CatalogSectionProps {
  products: ProductWithVariants[];
}

const CATEGORIES = [
  "ALL",
  "SHAWLS",
  "SUEDE LOAFERS",
  "LEATHER SHOES",
] as const;

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export function CatalogSection({ products }: CatalogSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCategory = (searchParams.get("category") || "ALL").toUpperCase();

  const [selectedColor, setSelectedColor] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const activeCategory = CATEGORIES.includes(
    urlCategory as (typeof CATEGORIES)[number]
  )
    ? urlCategory
    : "ALL";

  function setCategory(cat: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "ALL") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    const qs = params.toString();
    router.replace(qs ? `/?${qs}#catalog` : "/#catalog", { scroll: false });
    setSelectedColor("ALL");
  }

  const availableColors = useMemo(() => {
    const base =
      activeCategory === "ALL"
        ? products
        : products.filter((p) => p.category === activeCategory);

    const map = new Map<string, string>();
    for (const p of base) {
      if (!map.has(p.colorName)) {
        map.set(p.colorName, p.colorHex);
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products, activeCategory]);

  const filteredProducts = useMemo(() => {
    let list =
      activeCategory === "ALL"
        ? products
        : products.filter((p) => p.category === activeCategory);

    if (selectedColor !== "ALL") {
      list = list.filter((p) => p.colorName === selectedColor);
    }

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.pricePkr - a.pricePkr);
    } else if (sortBy === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else {
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return sorted;
  }, [products, activeCategory, selectedColor, sortBy]);

  return (
    <section
      id="catalog"
      className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14 sm:py-18 scroll-mt-16"
    >
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E5E5]">
        <div className="space-y-2">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E6E6E]">
            WINTER ARCHIVE & FOOTWEAR EDIT
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#111111]">
            {activeCategory === "ALL" ? "Complete Collection" : activeCategory}
          </h2>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] border transition-colors ${
                  isActive
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Swatch Filter & Sort Bar */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5E5E5]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] mr-2">
            <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" />
            TONE:
          </span>
          <button
            type="button"
            onClick={() => setSelectedColor("ALL")}
            className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border transition-colors ${
              selectedColor === "ALL"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#E5E5E5] text-[#6E6E6E] hover:border-[#111111] hover:text-[#111111]"
            }`}
          >
            All Tones
          </button>
          {availableColors.map((swatch) => {
            const active = selectedColor === swatch.name;
            return (
              <button
                key={swatch.name}
                type="button"
                onClick={() =>
                  setSelectedColor(active ? "ALL" : swatch.name)
                }
                title={swatch.name}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                  active
                    ? "border-[#111111] bg-[#F7F6F2] text-[#111111]"
                    : "border-[#E5E5E5] bg-[#FFFFFF] text-[#6E6E6E] hover:border-[#111111]"
                }`}
              >
                <span
                  className="w-2.5 h-2.5 border border-[#E5E5E5] shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                />
                <span>{swatch.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] tabular-nums">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "PIECE" : "PIECES"}
          </span>

          <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
            <span>SORT:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-[#E5E5E5] bg-[#FFFFFF] text-[#111111] px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] focus:border-[#111111] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </label>
        </div>
      </div>

      {/* 4-Column Product Grid (2-col mobile) */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#6E6E6E]">
            No pieces match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("ALL");
              setSelectedColor("ALL");
            }}
            className="border border-[#111111] px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#111111] hover:text-white transition-colors"
          >
            RESET FILTERS
          </button>
        </div>
      ) : (
        <div className="pt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </section>
  );
}
