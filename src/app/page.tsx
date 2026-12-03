import React, { Suspense } from "react";
import Link from "next/link";
import { getAllProductsWithVariants } from "@/db/queries";
import { StoreShell } from "@/components/StoreShell";
import { CatalogSection } from "@/components/CatalogSection";

async function StorefrontContent() {
  const products = await getAllProductsWithVariants();

  return (
    <StoreShell initialProducts={products}>
      {/* Full-Bleed Campaign Hero Banner */}
      <section className="relative w-full h-[64vh] min-h-[440px] max-h-[760px] bg-[#111111] overflow-hidden border-b border-[#E5E5E5]">
        <img
          src="/editorial/hero-campaign.webp"
          alt="ZAR خ AA Winter Campaign featuring Maroon Zari Shawl and Footwear Showcase"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/25 to-transparent" />

        <div className="relative z-10 mx-auto max-w-[1440px] h-full px-4 sm:px-8 pb-12 sm:pb-16 flex flex-col justify-end">
          <div className="max-w-xl space-y-4 text-white">
            <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-white/85">
              PAKISTAN WINTER & FOOTWEAR EDITION
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl leading-[1.1] tracking-tight">
              Crafted in Heritage Wool &amp; Pure Calfskin
            </h1>
            <p className="text-xs sm:text-sm text-white/85 max-w-md leading-relaxed">
              Structured winter shawls, suede walk loafers, and bench-finished
              leather shoes delivered nationwide with Cash on Delivery.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#catalog"
                className="bg-[#FFFFFF] text-[#111111] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#F7F6F2] transition-colors"
              >
                SHOP THE ARCHIVE
              </a>
              <Link
                href="/track-order"
                className="border border-white/70 bg-transparent text-white px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-white hover:text-[#111111] transition-colors"
              >
                TRACK ORDER
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2-Column Editorial Split */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <Link
            href="/?category=SHAWLS#catalog"
            className="group relative aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-[#F7F6F2] border border-[#E5E5E5]"
          >
            <img
              src="/editorial/split-shawls.webp"
              alt="The Shawl Archive — Midnight Black Zari-Edge Wool Shawl"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 text-white space-y-2">
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/80">
                STANDARD 2.5M DRAPE
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl tracking-wide">
                THE SHAWL ARCHIVE
              </h2>
              <span className="inline-block pt-1 text-[10px] font-medium uppercase tracking-[0.2em] border-b border-white pb-0.5">
                EXPLORE SHAWLS
              </span>
            </div>
          </Link>

          <Link
            href="/?category=LEATHER%20SHOES#catalog"
            className="group relative aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-[#F7F6F2] border border-[#E5E5E5]"
          >
            <img
              src="/editorial/split-footwear.webp"
              alt="Pure Leather Footwear — Handcrafted Suede & Leather Loafers"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 text-white space-y-2">
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/80">
                EU SIZES 40 – 44
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl tracking-wide">
                PURE LEATHER FOOTWEAR
              </h2>
              <span className="inline-block pt-1 text-[10px] font-medium uppercase tracking-[0.2em] border-b border-white pb-0.5">
                EXPLORE FOOTWEAR
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Filterable & Sortable 4-Column Product Grid */}
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 text-xs uppercase tracking-[0.18em] text-[#6E6E6E]">
            Loading collection...
          </div>
        }
      >
        <CatalogSection products={products} />
      </Suspense>
    </StoreShell>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#6E6E6E]">
          LOADING ZAR خ AA...
        </div>
      }
    >
      <StorefrontContent />
    </Suspense>
  );
}
