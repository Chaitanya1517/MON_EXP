export interface FormatINROptions {
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
  signed?: boolean;
}

const inrFormatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(maxDigits: number, minDigits: number): Intl.NumberFormat {
  const key = `${minDigits}:${maxDigits}`;
  let formatter = inrFormatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: maxDigits,
      minimumFractionDigits: minDigits,
    });
    inrFormatterCache.set(key, formatter);
  }
  return formatter;
}

export function formatINR(
  amount: number,
  options: FormatINROptions = {}
): string {
  const {
    maximumFractionDigits = 0,
    minimumFractionDigits = 0,
    signed = false,
  } = options;

  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = getFormatter(
    maximumFractionDigits,
    minimumFractionDigits
  ).format(Math.abs(safeAmount));

  if (safeAmount < 0) {
    return `-${formatted}`;
  }
  if (signed && safeAmount > 0) {
    return `+${formatted}`;
  }
  return formatted;
}
