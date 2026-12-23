import { FixedBillItem } from "@/lib/finance";

export interface DueSoonBill {
  bill: FixedBillItem;
  hoursUntilDue: number;
}

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

/**
 * Returns unpaid fixed bills whose due date/time is within the next 12 hours.
 * A bill on `dueDay` is treated as due by 23:59:59 of `dueDay` in the current month
 * (and also catches bills due tomorrow morning at 09:00 if within 12h).
 */
export function getBillsDueWithin12Hours(
  fixedBills: FixedBillItem[],
  now: Date
): DueSoonBill[] {
  const year = now.getFullYear();
  const month = now.getMonth();
  const currentDay = now.getDate();
  const nowMs = now.getTime();

  const results: DueSoonBill[] = [];

  for (const bill of fixedBills) {
    if (bill.isPaid) continue;

    // Due today -> due by end of today (or within 12h)
    if (bill.dueDay === currentDay) {
      const endOfDueDay = new Date(year, month, bill.dueDay, 23, 59, 59);
      const msLeft = Math.max(0, endOfDueDay.getTime() - nowMs);
      const hoursUntilDue = Math.min(12, Math.max(1, Math.ceil(msLeft / 3600000)));
      results.push({ bill, hoursUntilDue });
      continue;
    }

    // Due tomorrow -> check if within 12h of 09:00 on dueDay
    if (bill.dueDay - currentDay === 1) {
      const dueMorning = new Date(year, month, bill.dueDay, 9, 0, 0);
      const msLeft = dueMorning.getTime() - nowMs;
      if (msLeft >= 0 && msLeft <= TWELVE_HOURS_MS) {
        results.push({
          bill,
          hoursUntilDue: Math.max(1, Math.ceil(msLeft / 3600000)),
        });
      }
    }
  }

  return results;
}
