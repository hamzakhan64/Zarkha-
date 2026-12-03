"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  adminLogoutAction,
  deleteProductAction,
  saveProductAction,
  updateOrderStatusAction,
} from "@/app/actions/admin";
import {
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
  type OrderStatus,
  type OrderWithItems,
  type ProductCategory,
  type ProductWithVariants,
} from "@/db/schema";
import { formatPakistaniPhone, formatPkr } from "@/lib/format";
import { BrandWordmark } from "./BrandWordmark";

interface AdminDashboardClientProps {
  initialProducts: ProductWithVariants[];
  initialOrders: OrderWithItems[];
}

interface ProductEditorState {
  id?: number;
  title: string;
  slug: string;
  category: ProductCategory;
  pricePkr: string;
  compareAtPkr: string;
  colorName: string;
  colorHex: string;
  description: string;
  primaryImage: string;
  secondaryImage: string;
  isFeatured: boolean;
  variants: { sizeLabel: string; stockQty: string }[];
}

function defaultVariantsForCategory(cat: ProductCategory) {
  if (cat === "SHAWLS") {
    return [{ sizeLabel: "Standard 2.5m", stockQty: "10" }];
  }
  return ["40", "41", "42", "43", "44"].map((size) => ({
    sizeLabel: size,
    stockQty: "5",
  }));
}

function createEmptyEditor(): ProductEditorState {
  return {
    title: "",
    slug: "",
    category: "SUEDE LOAFERS",
    pricePkr: "7400",
    compareAtPkr: "",
    colorName: "",
    colorHex: "#111111",
    description: "",
    primaryImage: "/products/",
    secondaryImage: "/products/",
    isFeatured: false,
    variants: defaultVariantsForCategory("SUEDE LOAFERS"),
  };
}

export function AdminDashboardClient({
  initialProducts,
  initialOrders,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"orders" | "products">("orders");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [editor, setEditor] = useState<ProductEditorState | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredOrders =
    statusFilter === "ALL"
      ? initialOrders
      : initialOrders.filter((o) => o.status === statusFilter);

  async function handleOrderStatusChange(orderId: number, status: OrderStatus) {
    setBusyId(orderId);
    setFeedback(null);
    const res = await updateOrderStatusAction({ orderId, status });
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? "Failed to update order status.");
      return;
    }
    setFeedback(`Order status updated to ${status}.`);
    router.refresh();
  }

  function openEditProduct(product: ProductWithVariants) {
    setEditor({
      id: product.id,
      title: product.title,
      slug: product.slug,
      category: product.category,
      pricePkr: String(product.pricePkr),
      compareAtPkr: product.compareAtPkr ? String(product.compareAtPkr) : "",
      colorName: product.colorName,
      colorHex: product.colorHex,
      description: product.description,
      primaryImage: product.primaryImage,
      secondaryImage: product.secondaryImage,
      isFeatured: product.isFeatured,
      variants: product.variants.map((v) => ({
        sizeLabel: v.sizeLabel,
        stockQty: String(v.stockQty),
      })),
    });
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editor) return;
    setFeedback(null);

    const res = await saveProductAction({
      id: editor.id,
      title: editor.title,
      slug: editor.slug,
      category: editor.category,
      pricePkr: Number(editor.pricePkr),
      compareAtPkr: editor.compareAtPkr ? Number(editor.compareAtPkr) : null,
      colorName: editor.colorName,
      colorHex: editor.colorHex,
      description: editor.description,
      primaryImage: editor.primaryImage,
      secondaryImage: editor.secondaryImage,
      isFeatured: editor.isFeatured,
      variants: editor.variants.map((v) => ({
        sizeLabel: v.sizeLabel,
        stockQty: Math.max(0, Number(v.stockQty) || 0),
      })),
    });

    if (!res.ok) {
      setFeedback(res.error ?? "Could not save product.");
      return;
    }

    setEditor(null);
    setFeedback("Catalog updated.");
    router.refresh();
  }

  async function handleDeleteProduct(productId: number, title: string) {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    setBusyId(productId);
    const res = await deleteProductAction(productId);
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error ?? "Could not delete product.");
      return;
    }
    setFeedback(`Deleted "${title}".`);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      {/* Admin Top Header */}
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <BrandWordmark size="sm" />
            </Link>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6E6E] border-l border-[#E5E5E5] pl-4">
              OWNER CONSOLE
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] hover:text-[#111111]"
            >
              STOREFRONT
            </Link>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 border border-[#E5E5E5] px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#111111] hover:border-[#111111]"
              >
                <LogOut className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>SIGN OUT</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 space-y-8">
        {/* Metrics & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] border ${
                activeTab === "orders"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E5E5E5]"
              }`}
            >
              COD ORDERS ({initialOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] border ${
                activeTab === "products"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E5E5E5]"
              }`}
            >
              CATALOG &amp; STOCK ({initialProducts.length})
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={() => setEditor(createEmptyEditor())}
              className="inline-flex items-center justify-center gap-2 bg-[#111111] text-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] hover:bg-[#333333]"
            >
              <Plus className="w-4 h-4 stroke-[1.5]" />
              <span>ADD PRODUCT</span>
            </button>
          )}
        </div>

        {feedback && (
          <div className="border border-[#111111] bg-[#F7F6F2] px-4 py-3 text-xs text-[#111111] flex items-center justify-between">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-[10px] uppercase tracking-[0.16em]"
            >
              DISMISS
            </button>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {["ALL", ...ORDER_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border ${
                    statusFilter === st
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-[#FFFFFF] text-[#6E6E6E] border-[#E5E5E5]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="border border-[#E5E5E5] bg-[#F7F6F2] p-12 text-center text-xs uppercase tracking-[0.18em] text-[#6E6E6E]">
                No COD orders in this status.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#E5E5E5]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-serif text-lg text-[#111111]">
                            #{order.orderCode}
                          </span>
                          <span className="bg-[#F7F6F2] border border-[#E5E5E5] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]">
                            {order.paymentMethod}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E6E6E]">
                          {order.customerName} · {formatPakistaniPhone(order.phone)} ·{" "}
                          <span className="text-[#111111]">{order.city}</span>
                        </p>
                        <p className="text-xs text-[#6E6E6E]">
                          {order.address}
                          {order.notes ? ` (Note: ${order.notes})` : ""}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <span className="text-sm font-medium tabular-nums">
                          {formatPkr(order.totalPkr)}
                        </span>
                        <select
                          aria-label={`Order status for ${order.orderCode}`}
                          disabled={busyId === order.id}
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="border border-[#111111] bg-[#FFFFFF] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.18em] focus:outline-none"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#F7F6F2] border border-[#E5E5E5] px-3 py-2 text-xs flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            {item.titleSnapshot} ({item.sizeLabel}) × {item.qty}
                          </span>
                          <span className="tabular-nums shrink-0 font-medium">
                            {formatPkr(item.unitPricePkr * item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="overflow-x-auto border border-[#E5E5E5]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F7F6F2] text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                  <th className="py-3 px-4">Piece</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Variant Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-xs">
                {initialProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-[#F7F6F2]/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.primaryImage}
                          alt={product.title}
                          className="w-10 aspect-[3/4] object-cover border border-[#E5E5E5] bg-[#F7F6F2] shrink-0"
                        />
                        <div>
                          <p className="font-medium text-[#111111]">
                            {product.title}
                          </p>
                          <p className="text-[10px] text-[#6E6E6E]">
                            {product.colorName} · /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[10px] uppercase tracking-[0.16em]">
                      {product.category}
                    </td>
                    <td className="py-3 px-4 tabular-nums font-medium">
                      {formatPkr(product.pricePkr)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {product.variants.map((v) => (
                          <span
                            key={v.id}
                            className={`px-2 py-0.5 border text-[10px] tabular-nums ${
                              v.stockQty <= 0
                                ? "border-[#E5E5E5] text-[#6E6E6E] line-through"
                                : "border-[#E5E5E5] bg-[#F7F6F2] text-[#111111]"
                            }`}
                          >
                            {v.sizeLabel}: {v.stockQty}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(product)}
                        aria-label={`Edit ${product.title}`}
                        className="inline-flex items-center gap-1 border border-[#E5E5E5] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.16em] hover:border-[#111111]"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>EDIT</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() =>
                          handleDeleteProduct(product.id, product.title)
                        }
                        aria-label={`Delete ${product.title}`}
                        className="inline-flex items-center gap-1 border border-[#E5E5E5] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] hover:border-[#111111] hover:text-[#111111]"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Drawer/Modal */}
      {editor && (
        <div className="fixed inset-0 z-50 bg-[#111111]/50 flex items-center justify-center p-4">
          <div className="w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border border-[#111111] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
              <h2 className="font-serif text-xl text-[#111111]">
                {editor.id ? "Edit Product & Stock" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close product editor"
                className="p-1 text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditor((prev) =>
                        prev
                          ? {
                              ...prev,
                              title: val,
                              slug: prev.id
                                ? prev.slug
                                : val
                                    .toLowerCase()
                                    .replace(/[^a-z0-9]+/g, "-")
                                    .replace(/^-|-$/g, ""),
                            }
                          : null
                      );
                    }}
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.slug}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, slug: e.target.value } : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Category *
                  </label>
                  <select
                    value={editor.category}
                    onChange={(e) => {
                      const cat = e.target.value as ProductCategory;
                      setEditor((prev) =>
                        prev
                          ? {
                              ...prev,
                              category: cat,
                              variants: prev.id
                                ? prev.variants
                                : defaultVariantsForCategory(cat),
                            }
                          : null
                      );
                    }}
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={editor.pricePkr}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, pricePkr: e.target.value } : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Compare At (PKR)
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={editor.compareAtPkr}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, compareAtPkr: e.target.value } : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Color Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.colorName}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, colorName: e.target.value } : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Color Hex (#RRGGBB) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.colorHex}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, colorHex: e.target.value } : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Primary Image URL or /products/... *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.primaryImage}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, primaryImage: e.target.value } : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-[0.18em]">
                    Secondary Image URL or /products/... *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.secondaryImage}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev
                          ? { ...prev, secondaryImage: e.target.value }
                          : null
                      )
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] uppercase tracking-[0.18em]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editor.description}
                  onChange={(e) =>
                    setEditor((prev) =>
                      prev ? { ...prev, description: e.target.value } : null
                    )
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none resize-none"
                />
              </div>

              {/* Variants */}
              <div className="space-y-2 pt-2 border-t border-[#E5E5E5]">
                <p className="text-[10px] uppercase tracking-[0.18em] font-medium">
                  SIZE INVENTORY
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {editor.variants.map((v, idx) => (
                    <div key={v.sizeLabel} className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E6E6E]">
                        {v.sizeLabel}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={v.stockQty}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditor((prev) => {
                            if (!prev) return null;
                            const next = [...prev.variants];
                            next[idx] = { ...next[idx], stockQty: val };
                            return { ...prev, variants: next };
                          });
                        }}
                        className="w-full border border-[#E5E5E5] px-2.5 py-2 text-xs tabular-nums focus:border-[#111111] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs pt-2">
                <input
                  type="checkbox"
                  checked={editor.isFeatured}
                  onChange={(e) =>
                    setEditor((prev) =>
                      prev ? { ...prev, isFeatured: e.target.checked } : null
                    )
                  }
                />
                <span className="uppercase tracking-[0.16em] text-[10px]">
                  Featured in Default Editorial Grid
                </span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="border border-[#E5E5E5] px-5 py-2.5 text-[10px] uppercase tracking-[0.18em]"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="bg-[#111111] text-white px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333]"
                >
                  SAVE PRODUCT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
