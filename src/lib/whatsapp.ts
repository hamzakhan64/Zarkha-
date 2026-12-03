import { calculateShippingPkr, formatPkr } from "./format";

export const WHATSAPP_NUMBER = "923495000618";

export interface WhatsAppOrderItem {
  title: string;
  sizeLabel: string;
  qty: number;
  unitPricePkr: number;
}

export function buildWhatsAppOrderUrl(items: WhatsAppOrderItem[]): string {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPricePkr * item.qty,
    0
  );
  const shipping = calculateShippingPkr(subtotal);
  const total = subtotal + shipping;

  const lines = [
    "Assalam-o-Alaikum ZARخAA, I would like to place an order:",
    "",
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.title} — Size: ${item.sizeLabel} × ${item.qty} (${formatPkr(item.unitPricePkr * item.qty)})`
    ),
    "",
    `Subtotal: ${formatPkr(subtotal)}`,
    `Shipping: ${shipping === 0 ? "FREE (Above Rs. 5,000)" : formatPkr(shipping)}`,
    `Total: ${formatPkr(total)}`,
    "",
    "Please confirm availability and delivery details.",
  ];

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
