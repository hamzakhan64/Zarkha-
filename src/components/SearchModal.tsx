"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import type { ProductWithVariants } from "@/db/schema";
import { formatPkr } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";

interface SearchModalProps {
  products: ProductWithVariants[];
}

export function SearchModal({ products }: SearchModalProps) {
  const isOpen = useShopStore((s) => s.isSearchOpen);
  const closeSearch = useShopStore((s) => s.closeSearch);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      setQuery("");
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 8);
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search products"
      onCancel={(e) => {
        e.preventDefault();
        closeSearch();
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        ) {
          closeSearch();
        }
      }}
      className="mt-0 mb-auto mx-auto w-full max-w-[1440px] bg-[#FFFFFF] border-b border-[#E5E5E5] p-0 text-[#111111]"
    >
      <div className="p-4 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-[#111111] pb-3">
          <Search className="w-4 h-4 text-[#6E6E6E] stroke-[1.5]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="SEARCH SHAWLS, SUEDE LOAFERS, LEATHER SHOES..."
            autoFocus
            className="w-full bg-transparent text-xs sm:text-sm uppercase tracking-[0.14em] placeholder:text-[#6E6E6E] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="p-1 text-[#111111] hover:text-[#6E6E6E]"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {results.length === 0 ? (
            <p className="py-10 text-center text-xs uppercase tracking-[0.16em] text-[#6E6E6E]">
              No matching pieces found for &ldquo;{query}&rdquo;
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {results.slice(0, 8).map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  onClick={closeSearch}
                  className="group block space-y-2"
                >
                  <div className="aspect-[3/4] bg-[#F7F6F2] border border-[#E5E5E5] overflow-hidden">
                    <img
                      src={item.primaryImage}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#6E6E6E]">
                      {item.category}
                    </p>
                    <p className="text-xs font-medium text-[#111111] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs tabular-nums text-[#111111]">
                      {formatPkr(item.pricePkr)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
