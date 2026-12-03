import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/StoreShell";
import { TrackOrderClient } from "@/components/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track Order | ZAR خ AA",
  description:
    "Track your ZAR خ AA Cash on Delivery order across Pakistan using your order reference code and phone number.",
};

export default function TrackOrderPage() {
  return (
    <StoreShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[960px] px-4 py-16 text-xs uppercase tracking-[0.18em] text-[#6E6E6E]">
            Loading order tracker...
          </div>
        }
      >
        <TrackOrderClient />
      </Suspense>
    </StoreShell>
  );
}
