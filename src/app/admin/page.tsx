import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAllOrdersWithItems, getAllProductsWithVariants } from "@/db/queries";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Owner Admin | ZAR خ AA",
};

async function AdminDashboardContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) {
    redirect("/admin/login");
  }

  const [products, orders] = await Promise.all([
    getAllProductsWithVariants(),
    getAllOrdersWithItems(),
  ]);

  return (
    <AdminDashboardClient initialProducts={products} initialOrders={orders} />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#6E6E6E]">
          LOADING OWNER CONSOLE...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
