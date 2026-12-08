const DEFAULT_WHATSAPP_DIGITS = "919600891616";

export function normalizeWhatsappNumber(raw?: string | null): string {
  if (!raw) return DEFAULT_WHATSAPP_DIGITS;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits || DEFAULT_WHATSAPP_DIGITS;
}

export function buildWhatsAppUrl(message: string, phoneRaw?: string | null): string {
  const digits = normalizeWhatsappNumber(phoneRaw);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildProductEnquiryMessage(opts: {
  productName: string;
  weightKg: number;
  prepStyle: string;
  quantity: number;
  pricePerKg?: number | null;
}): string {
  const rateLine =
    typeof opts.pricePerKg === "number"
      ? `Configured rate: ₹${opts.pricePerKg}/kg (Est. ₹${Math.round(
          opts.pricePerKg * opts.weightKg * opts.quantity
        )})`
      : "Requesting today's stall rate confirmation";
  return [
    "Hello AJ Azeem Jabbar Stall,",
    `I would like to enquire / order: ${opts.productName}`,
    `Weight: ${opts.weightKg} kg × ${opts.quantity}`,
    `Preparation: ${opts.prepStyle}`,
    rateLine,
  ].join("\n");
}

export function buildWholesaleEnquiryMessage(opts: {
  referenceCode?: string;
  businessName: string;
  customerName: string;
  category: string;
  requiredKg: number;
  deliveryLocation: string;
  preferredDate: string;
}): string {
  return [
    "Hello AJ Azeem Jabbar Wholesale Desk,",
    opts.referenceCode ? `Enquiry Ref: ${opts.referenceCode}` : null,
    `Business: ${opts.businessName} (${opts.customerName})`,
    `Category: ${opts.category}`,
    `Required Quantity: ${opts.requiredKg} kg`,
    `Delivery Location: ${opts.deliveryLocation}`,
    `Preferred Date: ${opts.preferredDate}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildOrderAssistMessage(orderNumber: string, mobile: string): string {
  return [
    "Hello AJ Azeem Jabbar Support,",
    `Need assistance with Order Reference: ${orderNumber}`,
    `Registered Mobile: ${mobile}`,
  ].join("\n");
}
