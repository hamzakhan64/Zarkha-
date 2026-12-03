"use client";

import React, { Suspense, useEffect, useState } from "react";
import type { ProductWithVariants } from "@/db/schema";
import { Header } from "./Header";
import { QuickViewModal } from "./QuickViewModal";
import { WishlistDrawer } from "./WishlistDrawer";
import { SearchModal } from "./SearchModal";
import { BagDrawer } from "./BagDrawer";

interface StoreShellProps {
  initialProducts?: ProductWithVariants[];
  children: React.ReactNode;
}

export function StoreShell({
  initialProducts,
  children,
}: StoreShellProps) {
  const [fetchedProducts, setFetchedProducts] = useState<ProductWithVariants[]>(
    []
  );

  useEffect(() => {
    if (initialProducts !== undefined) {
      return;
    }
    let active = true;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: ProductWithVariants[]) => {
        if (active && Array.isArray(data)) {
          setFetchedProducts(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialProducts]);

  const products = initialProducts ?? fetchedProducts;

  return (
    <>
      <Suspense
        fallback={
          <div className="h-16 border-b border-[#E5E5E5] bg-[#FFFFFF]" />
        }
      >
        <Header />
      </Suspense>

      <main className="flex-1">{children}</main>

      <QuickViewModal />
      <WishlistDrawer products={products} />
      <SearchModal products={products} />
      <BagDrawer />
    </>
  );
}
