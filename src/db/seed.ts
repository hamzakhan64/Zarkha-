import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { products, productVariants } from "./schema";
import { SEED_PRODUCTS } from "./catalog-data";

async function seed() {
  console.log(`Seeding ${SEED_PRODUCTS.length} ZAR خ AA products...`);

  for (const item of SEED_PRODUCTS) {
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, item.slug),
    });

    let productId: number;

    if (existing) {
      await db
        .update(products)
        .set({
          title: item.title,
          category: item.category,
          pricePkr: item.pricePkr,
          compareAtPkr: item.compareAtPkr,
          colorName: item.colorName,
          colorHex: item.colorHex,
          description: item.description,
          primaryImage: item.primaryImage,
          secondaryImage: item.secondaryImage,
          isFeatured: item.isFeatured,
        })
        .where(eq(products.id, existing.id));
      productId = existing.id;
    } else {
      const [inserted] = await db
        .insert(products)
        .values({
          title: item.title,
          slug: item.slug,
          category: item.category,
          pricePkr: item.pricePkr,
          compareAtPkr: item.compareAtPkr,
          colorName: item.colorName,
          colorHex: item.colorHex,
          description: item.description,
          primaryImage: item.primaryImage,
          secondaryImage: item.secondaryImage,
          isFeatured: item.isFeatured,
        })
        .returning({ id: products.id });
      productId = inserted.id;
    }

    for (const variant of item.variants) {
      await db
        .insert(productVariants)
        .values({
          productId,
          sizeLabel: variant.sizeLabel,
          stockQty: variant.stockQty,
        })
        .onConflictDoNothing({
          target: [productVariants.productId, productVariants.sizeLabel],
        });
    }
  }

  console.log("Seed completed successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
