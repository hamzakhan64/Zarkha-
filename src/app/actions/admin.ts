"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import {
  ORDER_STATUSES,
  orders,
  PRODUCT_CATEGORIES,
  products,
  productVariants,
} from "@/db/schema";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminPin,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

async function assertAdminAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) {
    throw new Error("Unauthorized admin session.");
  }
}

export async function adminLoginAction(pin: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (!process.env.ADMIN_PIN) {
    return {
      ok: false,
      error: "ADMIN_PIN is not configured on the server.",
    };
  }

  if (!verifyAdminPin(pin)) {
    return { ok: false, error: "Incorrect owner PIN." };
  }

  const token = createAdminSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return { ok: true };
}

export async function adminLogoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}

const variantInputSchema = z.object({
  sizeLabel: z.string().trim().min(1),
  stockQty: z.number().int().min(0).max(9999),
});

const productFormSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(2).max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  category: z.enum(PRODUCT_CATEGORIES),
  pricePkr: z.number().int().min(100).max(500000),
  compareAtPkr: z.number().int().min(100).max(500000).nullable(),
  colorName: z.string().trim().min(2).max(60),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color hex must be #RRGGBB."),
  description: z.string().trim().min(10).max(1500),
  primaryImage: z.string().trim().min(1),
  secondaryImage: z.string().trim().min(1),
  isFeatured: z.boolean(),
  variants: z.array(variantInputSchema).min(1),
});

export async function saveProductAction(
  payload: z.infer<typeof productFormSchema>
): Promise<{ ok: boolean; error?: string }> {
  try {
    await assertAdminAuthenticated();
    const parsed = productFormSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid product data.",
      };
    }

    const data = parsed.data;

    await db.transaction(async (tx) => {
      if (data.id) {
        await tx
          .update(products)
          .set({
            title: data.title,
            slug: data.slug,
            category: data.category,
            pricePkr: data.pricePkr,
            compareAtPkr: data.compareAtPkr,
            colorName: data.colorName,
            colorHex: data.colorHex,
            description: data.description,
            primaryImage: data.primaryImage,
            secondaryImage: data.secondaryImage,
            isFeatured: data.isFeatured,
          })
          .where(eq(products.id, data.id));

        await tx
          .delete(productVariants)
          .where(eq(productVariants.productId, data.id));

        await tx.insert(productVariants).values(
          data.variants.map((v) => ({
            productId: data.id!,
            sizeLabel: v.sizeLabel,
            stockQty: v.stockQty,
          }))
        );
      } else {
        const [inserted] = await tx
          .insert(products)
          .values({
            title: data.title,
            slug: data.slug,
            category: data.category,
            pricePkr: data.pricePkr,
            compareAtPkr: data.compareAtPkr,
            colorName: data.colorName,
            colorHex: data.colorHex,
            description: data.description,
            primaryImage: data.primaryImage,
            secondaryImage: data.secondaryImage,
            isFeatured: data.isFeatured,
          })
          .returning({ id: products.id });

        await tx.insert(productVariants).values(
          data.variants.map((v) => ({
            productId: inserted.id,
            sizeLabel: v.sizeLabel,
            stockQty: v.stockQty,
          }))
        );
      }
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/products/${data.slug}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not save product.",
    };
  }
}

export async function deleteProductAction(
  productId: number
): Promise<{ ok: boolean; error?: string }> {
  try {
    await assertAdminAuthenticated();
    await db.delete(products).where(eq(products.id, productId));
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not delete product.",
    };
  }
}

const orderStatusSchema = z.object({
  orderId: z.number().int().positive(),
  status: z.enum(ORDER_STATUSES),
});

export async function updateOrderStatusAction(
  payload: z.infer<typeof orderStatusSchema>
): Promise<{ ok: boolean; error?: string }> {
  try {
    await assertAdminAuthenticated();
    const parsed = orderStatusSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: "Invalid status value." };
    }

    await db
      .update(orders)
      .set({ status: parsed.data.status })
      .where(eq(orders.id, parsed.data.orderId));

    revalidatePath("/admin");
    revalidatePath("/track-order");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update order status.",
    };
  }
}
