"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Package, Search, Truck } from "lucide-react";
import { trackOrderAction } from "@/app/actions/orders";
import type { OrderStatus, OrderWithItems } from "@/db/schema";
import { formatPakistaniPhone, formatPkr } from "@/lib/format";

const TRACKING_STEPS: { status: OrderStatus; label: string; detail: string }[] = [
  {
    status: "PENDING",
    label: "ORDER RECEIVED",
    detail: "COD request logged and queued for confirmation.",
  },
  {
    status: "CONFIRMED",
    label: "CONFIRMED",
    detail: "Order verified and scheduled for packing.",
  },
  {
    status: "DISPATCHED",
    label: "DISPATCHED",
    detail: "Handed over to courier for nationwide delivery.",
  },
  {
    status: "DELIVERED",
    label: "DELIVERED",
    detail: "Delivered and Cash on Delivery settled.",
  },
];

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") ?? "";
  const initialPhone = searchParams.get("phone") ?? "";

  const [orderCode, setOrderCode] = useState(initialCode);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runLookup(codeVal: string, phoneVal: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await trackOrderAction({
        orderCode: codeVal,
        phone: phoneVal,
      });
      if (!res.ok) {
        setOrder(null);
        setError(res.error);
      } else {
        setOrder(res.order);
      }
    } catch {
      setError("Could not reach order tracking service.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initialCode || !initialPhone) return;
    let active = true;
    (async () => {
      try {
        const res = await trackOrderAction({
          orderCode: initialCode,
          phone: initialPhone,
        });
        if (!active) return;
        if (!res.ok) {
          setOrder(null);
          setError(res.error);
        } else {
          setError(null);
          setOrder(res.order);
        }
      } catch {
        if (active) setError("Could not reach order tracking service.");
      }
    })();
    return () => {
      active = false;
    };
  }, [initialCode, initialPhone]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runLookup(orderCode, phone);
  }

  const currentStepIndex = order
    ? TRACKING_STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <div className="mx-auto max-w-[960px] px-4 sm:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-2 border-b border-[#E5E5E5] pb-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E6E6E]">
          NATIONWIDE COD DISPATCH
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#111111]">
          Track Your Order
        </h1>
        <p className="text-xs text-[#6E6E6E] max-w-lg leading-relaxed">
          Enter your unique ZAR خ AA order code (for example,{" "}
          <span className="text-[#111111] font-medium">#ZRK-4821</span>) and
          the Pakistani mobile number used at checkout.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-[#F7F6F2] border border-[#E5E5E5] p-6"
      >
        <div className="sm:col-span-5 space-y-1.5">
          <label
            htmlFor="track-code"
            className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
          >
            Order Code
          </label>
          <input
            id="track-code"
            type="text"
            required
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="#ZRK-4821"
            className="w-full bg-[#FFFFFF] border border-[#E5E5E5] px-3.5 py-3 text-xs uppercase tracking-[0.14em] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4 space-y-1.5">
          <label
            htmlFor="track-phone"
            className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
          >
            Mobile Number
          </label>
          <input
            id="track-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0349-5000618"
            className="w-full bg-[#FFFFFF] border border-[#E5E5E5] px-3.5 py-3 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111111] text-white py-3 px-5 flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] disabled:bg-[#6E6E6E] transition-colors"
          >
            <Search className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>{loading ? "CHECKING..." : "LOOKUP"}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="border border-[#111111] bg-[#FFFFFF] p-5 text-xs text-[#111111]">
          {error}
        </div>
      )}

      {/* Order Status Result */}
      {order && (
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F7F6F2]">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                ORDER REFERENCE
              </p>
              <p className="font-serif text-2xl text-[#111111]">
                #{order.orderCode}
              </p>
            </div>
            <div className="sm:text-right space-y-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                CURRENT STATUS
              </p>
              <span className="inline-block bg-[#111111] text-white px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em]">
                {order.status}
              </span>
            </div>
          </div>

          {/* 4-Step Progress Tracker */}
          {order.status === "CANCELLED" ? (
            <div className="p-6 text-xs text-[#6E6E6E]">
              This order has been marked as <strong className="text-[#111111]">CANCELLED</strong>. Please reach out on WhatsApp (+92 349 5000618) for assistance.
            </div>
          ) : (
            <div className="p-6 grid grid-cols-1 sm:grid-cols-4 gap-6">
              {TRACKING_STEPS.map((step, idx) => {
                const completed = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div
                    key={step.status}
                    className={`border-t-2 pt-3 space-y-1.5 ${
                      completed ? "border-[#111111]" : "border-[#E5E5E5]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-5 h-5 flex items-center justify-center border text-[10px] ${
                          completed
                            ? "bg-[#111111] border-[#111111] text-white"
                            : "bg-[#FFFFFF] border-[#E5E5E5] text-[#6E6E6E]"
                        }`}
                      >
                        {completed ? <Check className="w-3 h-3" /> : idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-medium uppercase tracking-[0.18em] ${
                          isCurrent || completed
                            ? "text-[#111111]"
                            : "text-[#6E6E6E]"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#6E6E6E]">
                      {step.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Customer & Itemized Summary */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#111111]">
                <Truck className="w-3.5 h-3.5 stroke-[1.5]" />
                DELIVERY DESTINATION
              </h2>
              <div className="text-xs space-y-1 text-[#6E6E6E]">
                <p className="font-medium text-[#111111]">
                  {order.customerName}
                </p>
                <p>{formatPakistaniPhone(order.phone)}</p>
                <p>{order.address}</p>
                <p className="uppercase tracking-[0.14em] text-[#111111]">
                  {order.city}, Pakistan
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#111111]">
                <Package className="w-3.5 h-3.5 stroke-[1.5]" />
                ITEMS &amp; COD TOTAL
              </h2>
              <ul className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#111111] truncate">
                        {item.titleSnapshot}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#6E6E6E]">
                        Size {item.sizeLabel} × {item.qty}
                      </p>
                    </div>
                    <span className="tabular-nums text-[#111111] shrink-0">
                      {formatPkr(item.unitPricePkr * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="space-y-1 text-xs pt-1">
                <div className="flex justify-between text-[#6E6E6E]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatPkr(order.subtotalPkr)}
                  </span>
                </div>
                <div className="flex justify-between text-[#6E6E6E]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {order.shippingPkr === 0
                      ? "FREE"
                      : formatPkr(order.shippingPkr)}
                  </span>
                </div>
                <div className="flex justify-between font-medium text-[#111111] pt-1 border-t border-[#E5E5E5]">
                  <span>Total Payable ({order.paymentMethod})</span>
                  <span className="tabular-nums">
                    {formatPkr(order.totalPkr)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
