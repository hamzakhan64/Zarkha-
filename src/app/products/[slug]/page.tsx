import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProductsWithVariants,
  getProductBySlug,
  getRelatedProducts,
} from "@/db/queries";
import { StoreShell } from "@/components/StoreShell";
import { ProductDetailView } from "@/components/ProductDetailView";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!process.env.DATABASE_URL) {
    return { title: "ZAR خ AA | Collection" };
  }
  try {
    const product = await getProductBySlug(slug);
    if (!product) {
      return { title: "Product Not Found | ZAR خ AA" };
    }
    return {
      title: `${product.title} | ZAR خ AA`,
      description: product.description,
    };
  } catch {
    return { title: "ZAR خ AA | Collection" };
  }
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getAllProductsWithVariants(),
  ]);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category, product.id);

  return (
    <StoreShell initialProducts={allProducts}>
      <ProductDetailView product={product} related={related} />
    </StoreShell>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#6E6E6E]">
          LOADING PIECE...
        </div>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}
