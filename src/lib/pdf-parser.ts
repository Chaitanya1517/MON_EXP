import { BillCategory } from "@/lib/finance";

export interface ParsedPdfItem {
  id: string;
  targetType: "fixedBill" | "monthlySalary";
  name: string;
  amount: number;
  dueDay: number;
  category: BillCategory;
  rawLine: string;
  selected: boolean;
}

function inferBillCategory(text: string): BillCategory {
  const lower = text.toLowerCase();
  if (lower.includes("rent") || lower.includes("lease")) return "Rent";
  if (lower.includes("emi") || lower.includes("loan")) return "EMI";
  if (
    lower.includes("netflix") ||
    lower.includes("spotify") ||
    lower.includes("prime") ||
    lower.includes("sub")
  ) {
    return "Subscription";
  }
  if (lower.includes("insur") || lower.includes("lic") || lower.includes("policy")) {
    return "Insurance";
  }
  return "Utility";
}

function extractDueDay(text: string): number {
  const dateMatch = text.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-]\d{2,4})?\b/);
  if (dateMatch) {
    const day = parseInt(dateMatch[1], 10);
    if (day >= 1 && day <= 31) return day;
  }
  const monthDayMatch = text.match(
    /\b(\d{1,2})\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i
  );
  if (monthDayMatch) {
    const day = parseInt(monthDayMatch[1], 10);
    if (day >= 1 && day <= 31) return day;
  }
  return 5;
}

export function parseStatementText(rawText: string): ParsedPdfItem[] {
  const lines = rawText
    .split(/\r?\n|(?=\s*(?:₹|INR|Rs\.?)\s*[\d,]+)/i)
    .map((l) => l.trim())
    .filter((l) => l.length > 3);

  const items: ParsedPdfItem[] = [];
  const seen = new Set<string>();

  const currencyRegex = /(?:₹|INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(currencyRegex);
    if (!match) continue;

    const numeric = parseFloat(match[1].replace(/,/g, ""));
    if (Number.isNaN(numeric) || numeric <= 0) continue;

    const cleanedName = line
      .replace(currencyRegex, "")
      .replace(/\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g, "")
      .replace(/[^\w\s&/-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 42);

    const name = cleanedName || `Statement Item #${items.length + 1}`;
    const dedupeKey = `${name.toLowerCase()}-${numeric}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const lower = line.toLowerCase();
    const isSalary =
      lower.includes("salary") ||
      lower.includes("payroll") ||
      lower.includes("credit") ||
      lower.includes("income");

    items.push({
      id: `pdf-${i}-${Math.random().toString(36).slice(2, 6)}`,
      targetType: isSalary ? "monthlySalary" : "fixedBill",
      name,
      amount: Math.round(numeric),
      dueDay: extractDueDay(line),
      category: inferBillCategory(line),
      rawLine: line.slice(0, 90),
      selected: true,
    });
  }

  return items;
}

export async function extractPdfText(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    pageTexts.push(strings.join(" "));
  }

  return pageTexts.join("\n");
}
