export function formatInr(amount: number | null | undefined): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWeight(kg: number): string {
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
}

export const ORDER_STATUS_STEPS = [
  { key: "ORDER_RECEIVED", label: "Order received" },
  { key: "ORDER_CONFIRMED", label: "Order confirmed" },
  { key: "PREPARING", label: "Preparing" },
  { key: "READY_FOR_DISPATCH", label: "Ready for dispatch" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  ORDER_RECEIVED: "Order received",
  ORDER_CONFIRMED: "Order confirmed",
  PREPARING: "Preparing",
  READY_FOR_DISPATCH: "Ready for dispatch",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export interface PrepStyleOption {
  id: string;
  label: string;
  tamilLabel?: string;
  extraPerKg?: number;
}

export function safeParsePrepStyles(jsonStr: string): PrepStyleOption[] {
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

export function safeParseWeights(jsonStr: string): number[] {
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) return parsed.map(Number).filter((n) => n > 0);
    return [0.5, 1, 1.5, 2];
  } catch {
    return [0.5, 1, 1.5, 2];
  }
}
