"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { BrandWordmark } from "./BrandWordmark";
import { useShopStore } from "@/store/useShopStore";
import { useIsHydrated } from "@/lib/useIsHydrated";

const NAV_CATEGORIES = [
  { label: "ALL", value: "ALL" },
  { label: "SHAWLS", value: "SHAWLS" },
  { label: "SUEDE LOAFERS", value: "SUEDE LOAFERS" },
  { label: "LEATHER SHOES", value: "LEATHER SHOES" },
] as const;

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "ALL";

  const bagItems = useShopStore((s) => s.bagItems);
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const openBag = useShopStore((s) => s.openBag);
  const openWishlist = useShopStore((s) => s.openWishlist);
  const openSearch = useShopStore((s) => s.openSearch);

  const mounted = useIsHydrated();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const bagCount = mounted
    ? bagItems.reduce((sum, item) => sum + item.qty, 0)
    : 0;
  const wishlistCount = mounted ? wishlistIds.length : 0;

  function handleCategoryClick(category: string) {
    setMobileMenuOpen(false);
    const params = new URLSearchParams(
      pathname === "/" ? searchParams.toString() : ""
    );
    if (category === "ALL") {
      params.delete("category");
    } else {
      params.set("category", category);
    }
    const qs = params.toString();
    const href = qs ? `/?${qs}#catalog` : "/#catalog";
    router.push(href);
  }

  return (
    <header className="sticky top-0 z-30 w-full bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E5E5E5]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Desktop Category Links / Mobile Menu Trigger */}
        <div className="flex items-center gap-6 flex-1 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1 text-[#111111] hover:text-[#6E6E6E] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
          </button>

          <nav
            aria-label="Primary categories"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_CATEGORIES.map((cat) => {
              const isActive =
                pathname === "/" && activeCategory.toUpperCase() === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className={`text-[11px] font-medium uppercase tracking-[0.18em] transition-colors whitespace-nowrap py-1 border-b ${
                    isActive
                      ? "text-[#111111] border-[#111111]"
                      : "text-[#6E6E6E] border-transparent hover:text-[#111111]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center: Brand Wordmark */}
        <Link
          href="/"
          className="shrink-0 flex items-center justify-center"
          aria-label="ZAR خ AA Home"
        >
          <BrandWordmark size="md" />
        </Link>

        {/* Right: Track Order, Search, Wishlist, Bag */}
        <div className="flex items-center justify-end gap-4 sm:gap-5 flex-1">
          <Link
            href="/track-order"
            className={`hidden md:inline-block text-[11px] font-medium uppercase tracking-[0.18em] transition-colors whitespace-nowrap py-1 border-b ${
              pathname === "/track-order"
                ? "text-[#111111] border-[#111111]"
                : "text-[#6E6E6E] border-transparent hover:text-[#111111]"
            }`}
          >
            TRACK ORDER
          </Link>

          <button
            type="button"
            onClick={openSearch}
            aria-label="Search catalog"
            className="p-1 text-[#111111] hover:text-[#6E6E6E] transition-colors"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.5]" />
          </button>

          <button
            type="button"
            onClick={openWishlist}
            aria-label={`Open wishlist (${wishlistCount} items)`}
            className="relative p-1 text-[#111111] hover:text-[#6E6E6E] transition-colors"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 bg-[#111111] text-white text-[9px] font-medium flex items-center justify-center leading-none">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openBag}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="relative flex items-center gap-1.5 p-1 text-[#111111] hover:text-[#6E6E6E] transition-colors"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] tabular-nums">
              ({bagCount})
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-4 space-y-3">
          {NAV_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => handleCategoryClick(cat.value)}
              className="block w-full text-left py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] border-b border-[#E5E5E5]"
            >
              {cat.label}
            </button>
          ))}
          <Link
            href="/track-order"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#6E6E6E]"
          >
            TRACK ORDER
          </Link>
        </div>
      )}
    </header>
  );
}
