import type { FinanceCategory, FinanceEntry, Season } from '../types.ts';

export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  isProfit: boolean;
  entryCount: number;
}

export interface CategoryBreakdownItem {
  category: FinanceCategory;
  amount: number;
  percentage: number;
}

export function calculateFinanceSummary(entries: FinanceEntry[]): FinanceSummary {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const e of entries) {
    const amt = Number(e.amount) || 0;
    if (amt <= 0) continue;
    if (e.type === 'income') {
      totalIncome += amt;
    } else if (e.type === 'expense') {
      totalExpense += amt;
    }
  }

  const netProfit = totalIncome - totalExpense;
  return {
    totalIncome,
    totalExpense,
    netProfit,
    isProfit: netProfit >= 0,
    entryCount: entries.length,
  };
}

export function filterFinanceEntries(
  entries: FinanceEntry[],
  filters: { cropId?: string; season?: Season | 'all' }
): FinanceEntry[] {
  return entries.filter((e) => {
    if (filters.cropId && filters.cropId !== 'all' && e.cropId !== filters.cropId) {
      return false;
    }
    if (filters.season && filters.season !== 'all' && e.season !== filters.season) {
      return false;
    }
    return true;
  });
}

export function groupExpensesByCategory(entries: FinanceEntry[]): CategoryBreakdownItem[] {
  const map = new Map<FinanceCategory, number>();
  let total = 0;

  for (const e of entries) {
    if (e.type !== 'expense') continue;
    const amt = Number(e.amount) || 0;
    if (amt <= 0) continue;
    total += amt;
    map.set(e.category, (map.get(e.category) || 0) + amt);
  }

  const list: CategoryBreakdownItem[] = [];
  for (const [category, amount] of map.entries()) {
    list.push({
      category,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
    });
  }

  return list.sort((a, b) => b.amount - a.amount);
}
