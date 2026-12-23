import { NextRequest } from "next/server";

interface BillSnapshot {
  name: string;
  amount: number;
  dueDay: number;
  category: string;
  isPaid: boolean;
}

interface FinanceContextPayload {
  userName?: string;
  clientNowISO?: string;
  salary: number;
  fixedBillsTotal: number;
  fixedBills: BillSnapshot[];
  dailyUsagesTotal: number;
  savingsGoal: number;
  safeToSpendToday: number;
  todayAllowance: number;
  spentToday: number;
  alreadySpent: number;
  remainingDaysInMonth: number;
  rolloverAmount: number;
  projectedTomorrowSafeToSpend: number;
  topCategory: { name: string; amount: number };
  modeTotals: { UPI: number; Card: number; Cash: number };
  upcomingBills12h: BillSnapshot[];
  upcomingBillsWeek: BillSnapshot[];
  todayExpensesCount: number;
  monthExpensesCount: number;
}

function fmt(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

interface StructuredAnswer {
  direct: string;
  bullets: string[];
  tipTone: "emerald" | "rose";
  tip: string;
  chips: string[];
}

function buildStructuredAnswer(
  question: string,
  ctx: FinanceContextPayload
): StructuredAnswer {
  const q = question.toLowerCase().trim();
  const displayName = ctx.userName?.trim() || "friend";
  const now = ctx.clientNowISO ? new Date(ctx.clientNowISO) : new Date();
  const isOverToday = ctx.safeToSpendToday < 0;
  const hasDueSoon = (ctx.upcomingBills12h?.length ?? 0) > 0;

  // --- INTENT ROUTER (Checked BEFORE financial summary) ---

  // 1. Time / Clock intent
  if (q.includes("time") || q.includes("clock")) {
    const timeStr = new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(now);
    return {
      direct: `It is currently ${timeStr}.`,
      bullets: [],
      tipTone: "emerald",
      tip: `Tip: Need a quick budget check or date update, ${displayName}?`,
      chips: ["What is today's date?", "How's the weather?", "Am I on track?"],
    };
  }

  // 2. Weather intent
  if (q.includes("weather")) {
    return {
      direct: `It looks like a clear day, ${displayName}! Perfect for a walk.`,
      bullets: [],
      tipTone: "emerald",
      tip: `Tip: A walk is ₹0 — great for keeping your No-Spend streak alive!`,
      chips: ["What time is it?", "Tell me a joke", "How much did I spend today?"],
    };
  }

  // 3. Date / Day / Today intent (avoid hijacking "spend today" / "spent today")
  const isFinancialToday =
    q.includes("spend") || q.includes("spent") || q.includes("safe");
  if (
    !isFinancialToday &&
    (q.includes("date") || q.includes("day") || q.includes("today"))
  ) {
    const fullDate = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
    return {
      direct: `Today is ${fullDate}.`,
      bullets: [],
      tipTone: "emerald",
      tip: `Tip: Ask me about your Safe-to-Spend or upcoming bills anytime!`,
      chips: ["What time is it?", "How much did I spend today?", "Upcoming bills?"],
    };
  }

  // 4. Greeting intent (hi / hello / hey)
  if (/\b(hi|hello|hey|namaste)\b/i.test(q) && !isFinancialToday) {
    return {
      direct: `Hi ${displayName}! How can I help you today?`,
      bullets: [],
      tipTone: "emerald",
      tip: `Tip: Ask me the time, weather, a joke, or check your Safe-to-Spend!`,
      chips: ["Am I on track?", "What time is it?", "Tell me a joke"],
    };
  }

  // 5. How are you?
  if (
    q.includes("how are you") ||
    q.includes("how r u") ||
    q.includes("how's it going") ||
    q.includes("hows it going")
  ) {
    return {
      direct: `Doing great, ${displayName}! Always ready to help.`,
      bullets: [],
      tipTone: "emerald",
      tip: `Tip: Ask me anything — from today's date to your monthly spend!`,
      chips: ["Tell me a joke", "What is today's date?", "Am I on track?"],
    };
  }

  // 6. Joke intent
  if (q.includes("joke") || q.includes("funny") || q.includes("laugh")) {
    const jokes = [
      `Why did the wallet go to therapy, ${displayName}? Because it had too many unresolved attachments to UPI!`,
      `Hey ${displayName}, my bank account is like an onion — opening it makes me cry, unless MonExp's rollover is positive!`,
      `Why don't budgets ever get lost, ${displayName}? Because they always follow the daily pace!`,
    ];
    const picked = jokes[now.getMinutes() % jokes.length];
    return {
      direct: picked,
      bullets: [],
      tipTone: "emerald",
      tip: `Tip: Laughing is free — ₹0 impact on your budget!`,
      chips: ["What time is it?", "How's the weather?", "Am I on track?"],
    };
  }

  const defaultFollowUps = (): string[] => {
    const list: string[] = [];
    if (isOverToday) {
      list.push("Why am I over?", "Fix tomorrow's limit");
    } else {
      list.push("Can I afford ₹3000?", "Biggest category?");
    }
    if (hasDueSoon || (ctx.upcomingBillsWeek?.length ?? 0) > 0) {
      list.push("Show due bills");
    } else {
      list.push("This month total?");
    }
    return list.slice(0, 3);
  };

  // Affordability check (e.g. "Can I afford ₹3000?")
  const amountMatch = question.replace(/,/g, "").match(/\d+/);
  const askedAmount = amountMatch ? parseInt(amountMatch[0], 10) : null;
  if (
    askedAmount &&
    (q.includes("afford") || q.includes("dinner") || q.includes("buy"))
  ) {
    const diff = ctx.safeToSpendToday - askedAmount;
    const futureDays = Math.max(1, ctx.remainingDaysInMonth - 1);
    if (diff >= 0) {
      return {
        direct: `Hi ${displayName}! Yes — you can afford ${fmt(askedAmount)} today.`,
        bullets: [
          `Safe-to-Spend right now: ${fmt(ctx.safeToSpendToday)}`,
          `Remaining today after spend: ${fmt(diff)}`,
          `Tomorrow's est. stays healthy at ${fmt(
            ctx.projectedTomorrowSafeToSpend
          )}`,
        ],
        tipTone: "emerald",
        tip: `Tip: You still have ${fmt(
          diff
        )} buffer today without touching tomorrow's allowance.`,
        chips: ["How much did I spend today?", "Upcoming bills?", "This month total?"],
      };
    }

    const overBy = Math.abs(diff);
    const adjustedTomorrow = Math.max(
      0,
      ctx.projectedTomorrowSafeToSpend - overBy / futureDays
    );
    return {
      direct: `Hi ${displayName}! ${fmt(askedAmount)} puts you ${fmt(overBy)} over today's limit.`,
      bullets: [
        `Current Safe-to-Spend today: ${fmt(ctx.safeToSpendToday)}`,
        `Overage if spent: ${fmt(overBy)}`,
        `Tomorrow's limit would drop to ${fmt(adjustedTomorrow)}`,
      ],
      tipTone: "rose",
      tip: `Tip: Wait until tomorrow or trim ${fmt(
        Math.round(overBy / Math.min(3, futureDays))
      )}/day for the next ${Math.min(3, futureDays)} days.`,
      chips: ["Fix tomorrow's limit", "Why am I over?", "Biggest category?"],
    };
  }

  // How much did I spend today?
  if (q.includes("spend today") || q.includes("spent today")) {
    return {
      direct: `Hi ${displayName}! You've spent ${fmt(ctx.spentToday)} across ${
        ctx.todayExpensesCount
      } transaction${ctx.todayExpensesCount === 1 ? "" : "s"} today.`,
      bullets: [
        `Today's starting allowance: ${fmt(ctx.todayAllowance)}`,
        `Safe-to-Spend remaining: ${fmt(ctx.safeToSpendToday)}`,
        `Daily recurring usages baseline: ${fmt(ctx.dailyUsagesTotal)}/day`,
      ],
      tipTone: isOverToday ? "rose" : "emerald",
      tip: isOverToday
        ? `Tip: You are ${fmt(
            Math.abs(ctx.safeToSpendToday)
          )} over today's plan — pause non-essential spends tonight.`
        : `Tip: Keep remaining spend under ${fmt(
            ctx.safeToSpendToday
          )} to boost tomorrow's rollover.`,
      chips: defaultFollowUps(),
    };
  }

  // This month total?
  if (q.includes("month total") || q.includes("this month")) {
    const pool = Math.max(
      0,
      ctx.salary - ctx.fixedBillsTotal - ctx.savingsGoal
    );
    const left = Math.max(0, pool - ctx.alreadySpent);
    return {
      direct: `Hi ${displayName}! Monthly discretionary spend is ${fmt(ctx.alreadySpent)} so far.`,
      bullets: [
        `Monthly discretionary pool: ${fmt(pool)}`,
        `Remaining for ${ctx.remainingDaysInMonth} days: ${fmt(left)}`,
        `Mode split: UPI ${fmt(ctx.modeTotals.UPI)} • Card ${fmt(
          ctx.modeTotals.Card
        )} • Cash ${fmt(ctx.modeTotals.Cash)}`,
      ],
      tipTone: ctx.rolloverAmount >= 0 ? "emerald" : "rose",
      tip:
        ctx.rolloverAmount >= 0
          ? `Tip: You're ${fmt(
              ctx.rolloverAmount
            )} under pace this month — great discipline!`
          : `Tip: You're ${fmt(
              Math.abs(ctx.rolloverAmount)
            )} ahead of pace; stick to ${fmt(ctx.safeToSpendToday)}/day.`,
      chips: defaultFollowUps(),
    };
  }

  // Am I on track? / Why am I over? / Fix tomorrow's limit
  if (
    q.includes("on track") ||
    q.includes("why am i over") ||
    q.includes("fix tomorrow")
  ) {
    const futureDays = Math.max(1, ctx.remainingDaysInMonth - 1);
    return {
      direct: isOverToday
        ? `Hi ${displayName}, you're over plan by ${fmt(Math.abs(ctx.safeToSpendToday))} today.`
        : `Hi ${displayName}! You're ON TRACK with ${fmt(
            ctx.safeToSpendToday
          )} left today.`,
      bullets: [
        `Today's spend: ${fmt(ctx.spentToday)} vs Allowance: ${fmt(
          ctx.todayAllowance
        )}`,
        `Monthly rollover balance: ${
          ctx.rolloverAmount >= 0 ? "+" : "-"
        }${fmt(Math.abs(ctx.rolloverAmount))}`,
        `Tomorrow's projected limit: ${fmt(ctx.projectedTomorrowSafeToSpend)}`,
      ],
      tipTone: isOverToday ? "rose" : "emerald",
      tip: isOverToday
        ? `Tip: Skip one ${ctx.topCategory.name} order tomorrow (${fmt(
            Math.round(Math.abs(ctx.safeToSpendToday) / Math.min(2, futureDays))
          )}) to rebalance.`
        : `Tip: Any unspent portion of ${fmt(
            ctx.safeToSpendToday
          )} rolls straight into tomorrow's limit.`,
      chips: ["Biggest category?", "Upcoming bills?", "This month total?"],
    };
  }

  // Biggest category?
  if (q.includes("category") || q.includes("where")) {
    const pct =
      ctx.alreadySpent > 0
        ? Math.round((ctx.topCategory.amount / ctx.alreadySpent) * 100)
        : 0;
    return {
      direct: `Hi ${displayName}! ${ctx.topCategory.name} is your biggest category at ${fmt(
        ctx.topCategory.amount
      )}.`,
      bullets: [
        `Share of monthly spend: ${pct}% of ${fmt(ctx.alreadySpent)}`,
        `UPI: ${fmt(ctx.modeTotals.UPI)} • Card: ${fmt(
          ctx.modeTotals.Card
        )} • Cash: ${fmt(ctx.modeTotals.Cash)}`,
        `Transactions logged this month: ${ctx.monthExpensesCount}`,
      ],
      tipTone: pct > 45 ? "rose" : "emerald",
      tip:
        pct > 45
          ? `Tip: ${ctx.topCategory.name} exceeds 45% of your spend — consider capping it this week.`
          : `Tip: Your category distribution is well-balanced across ${ctx.monthExpensesCount} entries.`,
      chips: defaultFollowUps(),
    };
  }

  // Upcoming bills? / Show due bills
  if (q.includes("bill") || q.includes("due")) {
    const pending = (ctx.fixedBills ?? []).filter((b) => !b.isPaid);
    const pendingTotal = pending.reduce((s, b) => s + b.amount, 0);
    const due12Count = ctx.upcomingBills12h?.length ?? 0;

    return {
      direct:
        pending.length > 0
          ? `Hi ${displayName}! You have ${pending.length} pending bill${
              pending.length > 1 ? "s" : ""
            } totaling ${fmt(pendingTotal)}.`
          : `Hi ${displayName}! All fixed bills (${fmt(ctx.fixedBillsTotal)}) are cleared!`,
      bullets: [
        `Due within 12 hours: ${due12Count} bill${due12Count === 1 ? "" : "s"}`,
        `Due this week: ${ctx.upcomingBillsWeek?.length ?? 0} bill${
          (ctx.upcomingBillsWeek?.length ?? 0) === 1 ? "" : "s"
        }`,
        `Total monthly fixed commitments: ${fmt(ctx.fixedBillsTotal)}`,
      ],
      tipTone: due12Count > 0 ? "rose" : "emerald",
      tip:
        due12Count > 0
          ? `Tip: ${ctx.upcomingBills12h[0].name} (${fmt(
              ctx.upcomingBills12h[0].amount
            )}) is due within 12h — mark it Auto-Paid once settled.`
          : `Tip: Your fixed bills are already reserved from your ${fmt(
              ctx.salary
            )} income.`,
      chips: ["Am I on track?", "How much did I spend today?", "This month total?"],
    };
  }

  // Default overview
  return {
    direct: `Hi ${displayName}! Safe-to-Spend today is ${fmt(ctx.safeToSpendToday)}.`,
    bullets: [
      `Spent today: ${fmt(ctx.spentToday)} of ${fmt(ctx.todayAllowance)}`,
      `Monthly spent: ${fmt(ctx.alreadySpent)} (${ctx.remainingDaysInMonth} days left)`,
      `Savings target locked: ${fmt(ctx.savingsGoal)}`,
    ],
    tipTone: isOverToday ? "rose" : "emerald",
    tip: isOverToday
      ? `Tip: You're ${fmt(
          Math.abs(ctx.safeToSpendToday)
        )} over today's limit — use Nightly Review to rebalance.`
      : `Tip: You're pacing well with ${fmt(
          ctx.projectedTomorrowSafeToSpend
        )} projected for tomorrow.`,
    chips: defaultFollowUps(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const financeContext = (body?.financeContext ?? {}) as FinanceContextPayload;

    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    const structured = buildStructuredAnswer(
      String(lastUserMessage),
      financeContext
    );

    const lines = [
      `DIRECT|${structured.direct}`,
      ...structured.bullets.map((b) => `BULLET|${b}`),
      `TIP|${structured.tipTone}|${structured.tip}`,
      `CHIPS|${structured.chips.join("||")}`,
    ];

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
          const line = lines[lineIdx];
          const words = line.split(" ");
          for (let w = 0; w < words.length; w++) {
            const chunk = (w === 0 ? "" : " ") + words[w];
            controller.enqueue(encoder.encode(chunk));
            await new Promise((resolve) => setTimeout(resolve, 14));
          }
          if (lineIdx < lines.length - 1) {
            controller.enqueue(encoder.encode("\n"));
          }
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch {
    return new Response("DIRECT|Unable to process financial context.", {
      status: 400,
    });
  }
}
