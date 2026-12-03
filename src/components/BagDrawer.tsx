"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { placeCodOrderAction } from "@/app/actions/orders";
import {
  calculateShippingPkr,
  formatPkr,
  FREE_SHIPPING_THRESHOLD_PKR,
  normalizePakistaniPhone,
} from "@/lib/format";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import { useShopStore } from "@/store/useShopStore";

const PAKISTAN_CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Peshawar",
  "Faisalabad",
  "Multan",
  "Sialkot",
  "Gujranwala",
  "Quetta",
  "Abbottabad",
  "Hyderabad",
];

export function BagDrawer() {
  const isOpen = useShopStore((s) => s.isBagOpen);
  const closeBag = useShopStore((s) => s.closeBag);
  const bagItems = useShopStore((s) => s.bagItems);
  const updateBagQty = useShopStore((s) => s.updateBagQty);
  const removeFromBag = useShopStore((s) => s.removeFromBag);
  const clearBag = useShopStore((s) => s.clearBag);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [checkoutMode, setCheckoutMode] = useState<"bag" | "cod" | "confirmed">(
    "bag"
  );
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Lahore");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    orderCode: string;
    totalPkr: number;
    phone: string;
  } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const subtotalPkr = bagItems.reduce(
    (sum, item) => sum + item.pricePkr * item.qty,
    0
  );
  const shippingPkr = calculateShippingPkr(subtotalPkr);
  const totalPkr = subtotalPkr + shippingPkr;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PKR - subtotalPkr
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotalPkr / FREE_SHIPPING_THRESHOLD_PKR) * 100)
  );

  const whatsappUrl = buildWhatsAppOrderUrl(
    bagItems.map((i) => ({
      title: i.title,
      sizeLabel: i.sizeLabel,
      qty: i.qty,
      unitPricePkr: i.pricePkr,
    }))
  );

  async function handleCodSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await placeCodOrderAction({
        customerName,
        phone,
        city,
        address,
        notes: notes || undefined,
        items: bagItems.map((item) => ({
          productId: item.productId,
          sizeLabel: item.sizeLabel,
          qty: item.qty,
        })),
      });

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      setConfirmation({
        orderCode: result.orderCode,
        totalPkr: result.totalPkr,
        phone: normalizePakistaniPhone(phone),
      });
      clearBag();
      setCheckoutMode("confirmed");
      setCustomerName("");
      setAddress("");
      setNotes("");
    } catch {
      setErrorMessage("Network error while placing COD order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleClose() {
    if (checkoutMode === "confirmed") {
      setCheckoutMode("bag");
      setConfirmation(null);
    }
    closeBag();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="bag-drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        ) {
          handleClose();
        }
      }}
      className="ml-auto mr-0 my-0 h-full max-h-none w-full max-w-[460px] bg-[#FFFFFF] border-l border-[#E5E5E5] p-0 text-[#111111]"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
            <h1
              id="bag-drawer-title"
              className="text-xs font-medium uppercase tracking-[0.2em]"
            >
              {checkoutMode === "confirmed"
                ? "ORDER CONFIRMED"
                : checkoutMode === "cod"
                ? "CASH ON DELIVERY"
                : `SHOPPING BAG (${bagItems.reduce((s, i) => s + i.qty, 0)})`}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            autoFocus
            className="p-1 text-[#111111] hover:text-[#6E6E6E]"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {checkoutMode !== "confirmed" && (
          <div className="px-6 py-3.5 bg-[#F7F6F2] border-b border-[#E5E5E5] space-y-2">
            <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
              <span className="flex items-center gap-1.5 text-[#111111] font-medium">
                <Truck className="w-3.5 h-3.5 stroke-[1.5]" />
                {subtotalPkr === 0
                  ? `Free Shipping Above ${formatPkr(FREE_SHIPPING_THRESHOLD_PKR)}`
                  : remainingForFreeShipping > 0
                  ? `Add ${formatPkr(remainingForFreeShipping)} for Free Shipping`
                  : "Unlocked: Free Nationwide Shipping"}
              </span>
              <span className="tabular-nums text-[#6E6E6E]">{progressPct}%</span>
            </div>
            <div className="w-full h-1 bg-[#E5E5E5] overflow-hidden">
              <div
                className="h-full bg-[#111111] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {checkoutMode === "confirmed" && confirmation ? (
            <div className="py-10 space-y-6">
              <div className="border border-[#111111] bg-[#F7F6F2] p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#111111]">
                  <CheckCircle2 className="w-5 h-5 stroke-[1.5]" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em]">
                    COD ORDER RECEIVED
                  </span>
                </div>
                <p className="font-serif text-2xl text-[#111111]">
                  #{confirmation.orderCode}
                </p>
                <p className="text-xs leading-relaxed text-[#6E6E6E]">
                  Thank you for ordering with ZAR خ AA. Our dispatch team will
                  confirm your order shortly. Keep your order code to track
                  nationwide delivery status.
                </p>
                <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#6E6E6E]">
                    COD Payable
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatPkr(confirmation.totalPkr)}
                  </span>
                </div>
              </div>

              <Link
                href={`/track-order?code=${encodeURIComponent(
                  confirmation.orderCode
                )}&phone=${encodeURIComponent(confirmation.phone)}`}
                onClick={handleClose}
                className="block w-full bg-[#111111] text-white text-center py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] transition-colors"
              >
                TRACK ORDER #{confirmation.orderCode}
              </Link>

              <button
                type="button"
                onClick={handleClose}
                className="block w-full border border-[#E5E5E5] py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#111111] hover:border-[#111111] transition-colors"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : bagItems.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#6E6E6E]">
                Your shopping bag is empty
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="border border-[#111111] px-6 py-3 text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#111111] hover:text-white transition-colors"
              >
                BROWSE COLLECTION
              </button>
            </div>
          ) : checkoutMode === "cod" ? (
            <form id="cod-checkout-form" onSubmit={handleCodSubmit} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                  Nationwide COD Details
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutMode("bag");
                    setErrorMessage(null);
                  }}
                  className="text-[10px] uppercase tracking-[0.18em] underline text-[#111111]"
                >
                  Back to Bag
                </button>
              </div>

              {errorMessage && (
                <div className="border border-[#111111] bg-[#F7F6F2] p-3 text-xs text-[#111111]">
                  {errorMessage}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="cod-name"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
                >
                  Full Name *
                </label>
                <input
                  id="cod-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Hamza Afridi"
                  className="w-full border border-[#E5E5E5] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cod-phone"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
                >
                  Pakistani Mobile Number (03XX-XXXXXXX) *
                </label>
                <input
                  id="cod-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0349-5000618"
                  className="w-full border border-[#E5E5E5] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cod-city"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
                >
                  City *
                </label>
                <input
                  id="cod-city"
                  type="text"
                  list="pk-cities"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore"
                  className="w-full border border-[#E5E5E5] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
                />
                <datalist id="pk-cities">
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cod-address"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
                >
                  Complete Delivery Address *
                </label>
                <textarea
                  id="cod-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Sector / Phase, Landmark"
                  className="w-full border border-[#E5E5E5] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cod-notes"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]"
                >
                  Delivery Notes (Optional)
                </label>
                <input
                  id="cod-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call before delivery"
                  className="w-full border border-[#E5E5E5] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
            </form>
          ) : (
            <div className="divide-y divide-[#E5E5E5]">
              {bagItems.map((item) => (
                <div
                  key={`${item.productId}-${item.sizeLabel}`}
                  className="py-4 flex gap-4"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={handleClose}
                    className="w-20 aspect-[3/4] bg-[#F7F6F2] border border-[#E5E5E5] shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={handleClose}
                          className="block text-xs font-medium text-[#111111] truncate"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E]">
                          Size: {item.sizeLabel} · {item.colorName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromBag(item.productId, item.sizeLabel)
                        }
                        aria-label={`Remove ${item.title}`}
                        className="p-1 text-[#6E6E6E] hover:text-[#111111]"
                      >
                        <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-[#E5E5E5]">
                        <button
                          type="button"
                          onClick={() =>
                            updateBagQty(
                              item.productId,
                              item.sizeLabel,
                              item.qty - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#111111] hover:bg-[#F7F6F2]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          disabled={item.qty >= item.maxStock}
                          onClick={() =>
                            updateBagQty(
                              item.productId,
                              item.sizeLabel,
                              item.qty + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#111111] hover:bg-[#F7F6F2] disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-medium tabular-nums">
                        {formatPkr(item.pricePkr * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {bagItems.length > 0 && checkoutMode !== "confirmed" && (
          <div className="border-t border-[#E5E5E5] bg-[#FFFFFF] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E6E6E]">
                <span className="uppercase tracking-[0.16em]">Subtotal</span>
                <span className="tabular-nums">{formatPkr(subtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#6E6E6E]">
                <span className="uppercase tracking-[0.16em]">Shipping</span>
                <span className="tabular-nums">
                  {shippingPkr === 0 ? "FREE" : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E5E5] text-sm font-medium text-[#111111]">
                <span className="uppercase tracking-[0.16em]">Total</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            {checkoutMode === "bag" ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setCheckoutMode("cod")}
                  className="w-full bg-[#111111] text-white py-3.5 px-4 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] transition-colors"
                >
                  PROCEED TO CASH ON DELIVERY
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full border border-[#111111] bg-[#FFFFFF] text-[#111111] py-3 px-4 flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] hover:bg-[#F7F6F2] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 stroke-[1.5]" />
                  <span>ORDER VIA WHATSAPP</span>
                </a>
              </div>
            ) : (
              <button
                type="submit"
                form="cod-checkout-form"
                disabled={isSubmitting}
                className="w-full bg-[#111111] text-white py-3.5 px-4 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] disabled:bg-[#6E6E6E] transition-colors"
              >
                {isSubmitting
                  ? "CONFIRMING COD ORDER..."
                  : `PLACE COD ORDER (${formatPkr(totalPkr)})`}
              </button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
