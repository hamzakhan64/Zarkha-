import Link from "next/link";
import { BrandWordmark } from "./BrandWordmark";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#E5E5E5] bg-[#FFFFFF] text-[#111111]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <BrandWordmark size="md" />
          <p className="max-w-sm text-xs leading-relaxed text-[#6E6E6E]">
            Hand-finished Pakistani winter shawls, pure suede summer loafers, and
            bench-crafted leather footwear. Dispatched nationwide across
            Pakistan with Cash on Delivery.
          </p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#111111]">
            WhatsApp Concierge: +92 349 5000618
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111111]">
            Collections
          </h3>
          <ul className="space-y-2 text-xs text-[#6E6E6E]">
            <li>
              <Link
                href="/?category=ALL#catalog"
                className="hover:text-[#111111] transition-colors"
              >
                All Pieces
              </Link>
            </li>
            <li>
              <Link
                href="/?category=SHAWLS#catalog"
                className="hover:text-[#111111] transition-colors"
              >
                Heritage Shawls
              </Link>
            </li>
            <li>
              <Link
                href="/?category=SUEDE%20LOAFERS#catalog"
                className="hover:text-[#111111] transition-colors"
              >
                Suede Loafers
              </Link>
            </li>
            <li>
              <Link
                href="/?category=LEATHER%20SHOES#catalog"
                className="hover:text-[#111111] transition-colors"
              >
                Pure Leather Shoes
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111111]">
            Client Services
          </h3>
          <ul className="space-y-2 text-xs text-[#6E6E6E]">
            <li>
              <Link
                href="/track-order"
                className="hover:text-[#111111] transition-colors"
              >
                Track Your COD Order
              </Link>
            </li>
            <li>
              <a
                href="https://wa.me/923495000618"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#111111] transition-colors"
              >
                Direct WhatsApp Support
              </a>
            </li>
            <li>
              <Link
                href="/admin"
                className="hover:text-[#111111] transition-colors"
              >
                Owner Portal
              </Link>
            </li>
          </ul>
          <div className="pt-2 border-t border-[#E5E5E5] text-[11px] text-[#6E6E6E]">
            Flat Rs. 250 nationwide shipping · Free above Rs. 5,000
          </div>
        </div>
      </div>

      <div className="border-t border-[#E5E5E5] py-5 px-4 sm:px-8">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
          <span>© {new Date().getFullYear()} ZAR خ AA PAKISTAN. ALL RIGHTS RESERVED.</span>
          <span>LAHORE · KARACHI · ISLAMABAD · PESHAWAR</span>
        </div>
      </div>
    </footer>
  );
}
