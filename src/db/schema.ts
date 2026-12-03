import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const PRODUCT_CATEGORIES = [
  "SHAWLS",
  "SUEDE LOAFERS",
  "LEATHER SHOES",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").$type<ProductCategory>().notNull(),
  pricePkr: integer("price_pkr").notNull(),
  compareAtPkr: integer("compare_at_pkr"),
  colorName: text("color_name").notNull(),
  colorHex: text("color_hex").notNull(),
  description: text("description").notNull(),
  primaryImage: text("primary_image").notNull(),
  secondaryImage: text("secondary_image").notNull(),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sizeLabel: text("size_label").notNull(),
    stockQty: integer("stock_qty").notNull().default(0),
  },
  (table) => [
    uniqueIndex("product_variants_product_size_idx").on(
      table.productId,
      table.sizeLabel
    ),
  ]
);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderCode: text("order_code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  notes: text("notes"),
  subtotalPkr: integer("subtotal_pkr").notNull(),
  shippingPkr: integer("shipping_pkr").notNull(),
  totalPkr: integer("total_pkr").notNull(),
  paymentMethod: text("payment_method").notNull().default("COD"),
  status: text("status").$type<OrderStatus>().notNull().default("PENDING"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  titleSnapshot: text("title_snapshot").notNull(),
  sizeLabel: text("size_label").notNull(),
  qty: integer("qty").notNull(),
  unitPricePkr: integer("unit_price_pkr").notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
}));

export const productVariantsRelations = relations(
  productVariants,
  ({ one }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
  })
);

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export type ProductRow = typeof products.$inferSelect;
export type ProductVariantRow = typeof productVariants.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;

export interface ProductWithVariants extends ProductRow {
  variants: ProductVariantRow[];
}

export interface OrderWithItems extends OrderRow {
  items: OrderItemRow[];
}
