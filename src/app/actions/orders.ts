"use server";

import crypto from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import {
  orderItems,
  orders,
  products,
  productVariants,
  type OrderWithItems,
} from "@/db/schema";
import {
  calculateShippingPkr,
  isValidPakistaniPhone,
  normalizeOrderCode,
  normalizePakistaniPhone,
} from "@/lib/format";

const codOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120),
  phone: z
    .string()
    .trim()
    .refine(isValidPakistaniPhone, "Enter a valid Pakistani number (03XX-XXXXXXX)."),
  city: z.string().trim().min(2, "Please enter your city.").max(80),
  address: z
    .string()
    .trim()
    .min(6, "Please enter your complete street address.")
    .max(300),
  notes: z.string().trim().max(300).optional(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        sizeLabel: z.string().trim().min(1),
        qty: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Your bag is empty."),
});

export type CodOrderActionResult =
  | {
      ok: true;
      orderCode: string;
      subtotalPkr: number;
      shippingPkr: number;
      totalPkr: number;
    }
  | {
      ok: false;
      error: string;
    };

function generateOrderCode(): string {
  const num = crypto.randomInt(1000, 10000);
  return `ZRK-${num}`;
}

export async function placeCodOrderAction(
  payload: z.infer<typeof codOrderSchema>
): Promise<CodOrderActionResult> {
  const parsed = codOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid checkout details.",
    };
  }

  const data = parsed.data;
  const canonicalPhone = normalizePakistaniPhone(data.phone);

  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      error:
        "Neon PostgreSQL DATABASE_URL is not configured yet in .env.local. Use Order via WhatsApp or add DATABASE_URL to enable live COD orders.",
    };
  }

  try {
    const result = await db.transaction(async (tx) => {
      let subtotalPkr = 0;
      const lineSnapshots: {
        productId: number;
        slug: string;
        titleSnapshot: string;
        sizeLabel: string;
        qty: number;
        unitPricePkr: number;
      }[] = [];

      for (const item of data.items) {
        const product = await tx.query.products.findFirst({
          where: eq(products.id, item.productId),
        });

        if (!product) {
          throw new Error("One of the selected items is no longer available.");
        }

        const updatedVariants = await tx
          .update(productVariants)
          .set({
            stockQty: sql`${productVariants.stockQty} - ${item.qty}`,
          })
          .where(
            and(
              eq(productVariants.productId, item.productId),
              eq(productVariants.sizeLabel, item.sizeLabel),
              gte(productVariants.stockQty, item.qty)
            )
          )
          .returning();

        if (updatedVariants.length === 0) {
          throw new Error(
            `Insufficient stock for ${product.title} (Size ${item.sizeLabel}).`
          );
        }

        subtotalPkr += product.pricePkr * item.qty;
        lineSnapshots.push({
          productId: product.id,
          slug: product.slug,
          titleSnapshot: product.title,
          sizeLabel: item.sizeLabel,
          qty: item.qty,
          unitPricePkr: product.pricePkr,
        });
      }

      const shippingPkr = calculateShippingPkr(subtotalPkr);
      const totalPkr = subtotalPkr + shippingPkr;

      let orderCode = generateOrderCode();
      for (let attempt = 0; attempt < 5; attempt++) {
        const collision = await tx.query.orders.findFirst({
          where: eq(orders.orderCode, orderCode),
          columns: { id: true },
        });
        if (!collision) break;
        orderCode = generateOrderCode();
      }

      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderCode,
          customerName: data.customerName,
          phone: canonicalPhone,
          city: data.city,
          address: data.address,
          notes: data.notes || null,
          subtotalPkr,
          shippingPkr,
          totalPkr,
          paymentMethod: "COD",
          status: "PENDING",
        })
        .returning();

      await tx.insert(orderItems).values(
        lineSnapshots.map((line) => ({
          orderId: insertedOrder.id,
          productId: line.productId,
          titleSnapshot: line.titleSnapshot,
          sizeLabel: line.sizeLabel,
          qty: line.qty,
          unitPricePkr: line.unitPricePkr,
        }))
      );

      return {
        orderCode: insertedOrder.orderCode,
        subtotalPkr,
        shippingPkr,
        totalPkr,
        slugs: [...new Set(lineSnapshots.map((l) => l.slug))],
      };
    });

    revalidatePath("/");
    revalidatePath("/admin");
    for (const slug of result.slugs) {
      revalidatePath(`/products/${slug}`);
    }

    return {
      ok: true,
      orderCode: result.orderCode,
      subtotalPkr: result.subtotalPkr,
      shippingPkr: result.shippingPkr,
      totalPkr: result.totalPkr,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not submit your COD order.";
    return { ok: false, error: message };
  }
}

const trackOrderSchema = z.object({
  orderCode: z.string().trim().min(3, "Enter your order code (e.g., #ZRK-1234)."),
  phone: z
    .string()
    .trim()
    .refine(isValidPakistaniPhone, "Enter the phone number used on the order."),
});

export type TrackOrderActionResult =
  | { ok: true; order: OrderWithItems }
  | { ok: false; error: string };

export async function trackOrderAction(
  payload: z.infer<typeof trackOrderSchema>
): Promise<TrackOrderActionResult> {
  const parsed = trackOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid tracking details.",
    };
  }

  const normalizedCode = normalizeOrderCode(parsed.data.orderCode);
  const normalizedPhone = normalizePakistaniPhone(parsed.data.phone);

  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      error:
        "Neon PostgreSQL DATABASE_URL is not configured yet in .env.local.",
    };
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.orderCode, normalizedCode),
    with: { items: true },
  });

  if (!order || normalizePakistaniPhone(order.phone) !== normalizedPhone) {
    return {
      ok: false,
      error:
        "No matching order found. Verify your order code (#ZRK-XXXX) and phone number.",
    };
  }

  return { ok: true, order };
}
