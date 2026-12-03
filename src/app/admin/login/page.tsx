"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { adminLoginAction } from "@/app/actions/admin";
import { BrandWordmark } from "@/components/BrandWordmark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adminLoginAction(pin);
      if (!res.ok) {
        setError(res.error ?? "Authentication failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not authenticate admin session.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-16 bg-[#F7F6F2]">
      <div className="w-full max-w-[400px] bg-[#FFFFFF] border border-[#E5E5E5] p-8 space-y-6">
        <div className="space-y-3 text-center">
          <BrandWordmark size="md" />
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E6E6E]">
            OWNER ADMIN PORTAL
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border border-[#111111] bg-[#F7F6F2] p-3 text-xs text-[#111111]">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-pin"
              className="block text-[10px] uppercase tracking-[0.18em] text-[#111111]"
            >
              Owner PIN / Password
            </label>
            <div className="relative">
              <input
                id="admin-pin"
                type="password"
                required
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN"
                className="w-full border border-[#E5E5E5] px-3.5 py-3 pr-10 text-xs tracking-[0.2em] focus:border-[#111111] focus:outline-none"
              />
              <Lock className="w-3.5 h-3.5 text-[#6E6E6E] absolute right-3.5 top-1/2 -translate-y-1/2 stroke-[1.5]" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111111] text-white py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#333333] disabled:bg-[#6E6E6E] transition-colors"
          >
            {loading ? "VERIFYING..." : "UNLOCK DASHBOARD"}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E5E5E5] text-center">
          <Link
            href="/"
            className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] hover:text-[#111111]"
          >
            ← RETURN TO STOREFRONT
          </Link>
        </div>
      </div>
    </div>
  );
}
