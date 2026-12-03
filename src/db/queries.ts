import { desc, eq, ne, and } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "./index";
import {
  orders,
  products,
  type OrderWithItems,
  type ProductCategory,
  type ProductVariantRow,
  type ProductWithVariants,
} from "./schema";
import { normalizeOrderCode, normalizePakistaniPhone } from "@/lib/format";

function sortVariants(variants: ProductVariantRow[]): ProductVariantRow[] {
  return [...variants].sort((a, b) =>
    a.sizeLabel.localeCompare(b.sizeLabel, undefined, { numeric: true })
  );
}

export async function getAllProductsWithVariants(): Promise<
  ProductWithVariants[]
> {
  await connection();
  const rows = await db.query.products.findMany({
    with: { variants: true },
    orderBy: [desc(products.isFeatured), desc(products.createdAt)],
  });

  return rows.map((row) => ({
    ...row,
    variants: sortVariants(row.variants),
  }));
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithVariants | null> {
  await connection();
  const row = await db.query.products.findFirst({
    where: eq(products.slug, slug),
    with: { variants: true },
  });

  if (!row) return null;
  return {
    ...row,
    variants: sortVariants(row.variants),
  };
}

export async function getRelatedProducts(
  category: ProductCategory,
  excludeId: number
): Promise<ProductWithVariants[]> {
  await connection();
  const rows = await db.query.products.findMany({
    where: and(eq(products.category, category), ne(products.id, excludeId)),
    with: { variants: true },
    orderBy: [desc(products.isFeatured), desc(products.createdAt)],
    limit: 4,
  });

  return rows.map((row) => ({
    ...row,
    variants: sortVariants(row.variants),
  }));
}

export async function getAllOrdersWithItems(): Promise<OrderWithItems[]> {
  await connection();
  return db.query.orders.findMany({
    with: { items: true },
    orderBy: [desc(orders.createdAt)],
  });
}

export async function lookupOrderForTracking(
  rawCode: string,
  rawPhone: string
): Promise<OrderWithItems | null> {
  await connection();
  const normalizedCode = normalizeOrderCode(rawCode);
  const normalizedPhone = normalizePakistaniPhone(rawPhone);

  if (!normalizedCode || !normalizedPhone) {
    return null;
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.orderCode, normalizedCode),
    with: { items: true },
  });

  if (!order) return null;
  if (normalizePakistaniPhone(order.phone) !== normalizedPhone) {
    return null;
  }

  return order;
}
