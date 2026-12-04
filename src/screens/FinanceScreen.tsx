import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type {
  FinanceCategory,
  FinanceEntry,
  FinanceType,
  Language,
  Season,
} from '../types';
import { t } from '../data/translations';
import { CROPS } from '../data/crops';
import {
  calculateFinanceSummary,
  filterFinanceEntries,
  groupExpensesByCategory,
} from '../utils/finance';
import { ListenButton } from '../components/ListenButton';

interface FinanceScreenProps {
  lang: Language;
  entries: FinanceEntry[];
  onAddEntry: (entry: FinanceEntry) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

const EXPENSE_CATEGORIES: FinanceCategory[] = [
  'seeds',
  'fertilizers',
  'labour',
  'irrigation',
  'equipment',
  'other',
];

const INCOME_CATEGORIES: FinanceCategory[] = ['crop_sale', 'other'];

export const FinanceScreen: React.FC<FinanceScreenProps> = ({
  lang,
  entries,
  onAddEntry,
  onDeleteEntry,
}) => {
  const [filterCrop, setFilterCrop] = useState<string>('all');
  const [filterSeason, setFilterSeason] = useState<Season | 'all'>('all');

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [type, setType] = useState<FinanceType>('expense');
  const [category, setCategory] = useState<FinanceCategory>('seeds');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cropId, setCropId] = useState<string>('general');
  const [season, setSeason] = useState<Season>('kharif');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = filterFinanceEntries(entries, {
    cropId: filterCrop,
    season: filterSeason,
  });
  const summary = calculateFinanceSummary(filtered);
  const categoryBreakdown = groupExpensesByCategory(filtered);

  const getCategoryLabel = (cat: FinanceCategory): string => {
    switch (cat) {
      case 'seeds':
        return t('catSeeds', lang);
      case 'fertilizers':
        return t('catFertilizers', lang);
      case 'labour':
        return t('catLabour', lang);
      case 'irrigation':
        return t('catIrrigation', lang);
      case 'equipment':
        return t('catEquipment', lang);
      case 'crop_sale':
        return t('catCropSale', lang);
      default:
        return t('catOther', lang);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0 || saving) return;

    setSaving(true);
    const entry: FinanceEntry = {
      id: `fin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      category,
      amount: Math.round(numeric),
      date,
      cropId,
      season,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    };
    await onAddEntry(entry);
    setType('expense');
    setCategory('seeds');
    setAmount('');
    setNote('');
    setFormOpen(false);
    setSaving(false);
  };

  const maxBar = Math.max(1, summary.totalIncome, summary.totalExpense);
  const incomePct = Math.round((summary.totalIncome / maxBar) * 100);
  const expensePct = Math.round((summary.totalExpense / maxBar) * 100);

  const speakSummary = `${t('totalIncomeLabel', lang)}: ₹${summary.totalIncome}. ${t('totalExpenseLabel', lang)}: ₹${summary.totalExpense}. ${
    summary.isProfit ? t('netProfitLabel', lang) : t('netLossLabel', lang)
  }: ₹${Math.abs(summary.netProfit)}.`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">{t('financeTitle', lang)}</h1>
        <ListenButton text={speakSummary} lang={lang} compact />
      </div>

      {/* Profit / Loss Hero & Totals */}
      <section className="rounded-3xl bg-white border border-stone-200 p-4 shadow-sm space-y-3">
        <div
          className={`rounded-2xl p-4 flex items-center justify-between ${
            summary.isProfit
              ? 'bg-emerald-50 border border-emerald-200 text-[#166534]'
              : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wide">
              {summary.isProfit ? t('netProfitLabel', lang) : t('netLossLabel', lang)}
            </div>
            <div className="text-3xl font-bold tabular-nums mt-0.5">
              {summary.isProfit ? '+' : '-'}₹{Math.abs(summary.netProfit).toLocaleString('en-IN')}
            </div>
          </div>
          {summary.isProfit ? (
            <TrendingUp className="w-9 h-9 text-[#166534]" />
          ) : (
            <TrendingDown className="w-9 h-9 text-red-700" />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#FBF9F2] border border-stone-200 p-3">
            <div className="flex items-center gap-1 text-xs font-bold text-emerald-800">
              <ArrowDownLeft className="w-4 h-4" />
              <span>{t('totalIncomeLabel', lang)}</span>
            </div>
            <div className="text-xl font-bold text-emerald-900 tabular-nums mt-1">
              ₹{summary.totalIncome.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FBF9F2] border border-stone-200 p-3">
            <div className="flex items-center gap-1 text-xs font-bold text-amber-900">
              <ArrowUpRight className="w-4 h-4" />
              <span>{t('totalExpenseLabel', lang)}</span>
            </div>
            <div className="text-xl font-bold text-stone-900 tabular-nums mt-1">
              ₹{summary.totalExpense.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Simple Visual Bar Chart: Income vs Expenses */}
        {(summary.totalIncome > 0 || summary.totalExpense > 0) && (
          <div className="pt-2 border-t border-stone-100 space-y-2">
            <div>
              <div className="flex justify-between text-xs font-bold text-emerald-900 mb-1">
                <span>{t('incomeLabelShort', lang)}</span>
                <span className="tabular-nums">₹{summary.totalIncome.toLocaleString('en-IN')}</span>
              </div>
              <div className="h-3 rounded-full bg-stone-100 overflow-hidden">
                <div className="h-full rounded-full bg-[#166534]" style={{ width: `${incomePct}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-amber-900 mb-1">
                <span>{t('expenseLabel', lang)}</span>
                <span className="tabular-nums">₹{summary.totalExpense.toLocaleString('en-IN')}</span>
              </div>
              <div className="h-3 rounded-full bg-stone-100 overflow-hidden">
                <div className="h-full rounded-full bg-amber-600" style={{ width: `${expensePct}%` }} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Expense Breakdown Chart */}
      {categoryBreakdown.length > 0 && (
        <section className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-2.5">
          <h2 className="text-sm font-bold text-stone-800">{t('totalExpenseLabel', lang)}</h2>
          {categoryBreakdown.map((item) => (
            <div key={item.category}>
              <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                <span>{getCategoryLabel(item.category)}</span>
                <span className="tabular-nums">
                  ₹{item.amount.toLocaleString('en-IN')} ({item.percentage}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                <div className="h-full rounded-full bg-amber-600" style={{ width: `${item.percentage}%` }} />
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Add Entry Toggle CTA */}
      <button
        type="button"
        onClick={() => setFormOpen((v) => !v)}
        className="w-full min-h-[56px] rounded-2xl bg-[#166534] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm"
      >
        <Plus className="w-5 h-5" />
        <span>{t('addEntryTitle', lang)}</span>
      </button>

      {/* Add Expense / Income Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border-2 border-[#166534]/40 p-4 space-y-3 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategory('seeds');
              }}
              className={`min-h-[48px] rounded-xl border-2 font-bold text-sm ${
                type === 'expense'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              {t('expenseLabel', lang)}
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('crop_sale');
              }}
              className={`min-h-[48px] rounded-xl border-2 font-bold text-sm ${
                type === 'income'
                  ? 'bg-[#166534] text-white border-[#166534]'
                  : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              {t('incomeLabelShort', lang)}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="fin-amount" className="block text-xs font-bold text-stone-700 mb-1">
                {t('amountLabel', lang)}
              </label>
              <input
                id="fin-amount"
                type="number"
                min={1}
                step={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1500"
                className="w-full min-h-[48px] rounded-xl border-2 border-stone-300 px-3 text-lg font-bold bg-[#FBF9F2]"
              />
            </div>
            <div>
              <label htmlFor="fin-date" className="block text-xs font-bold text-stone-700 mb-1">
                {t('dateLabel', lang)}
              </label>
              <input
                id="fin-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-[#FBF9F2]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fin-category" className="block text-xs font-bold text-stone-700 mb-1">
              {t('categoryLabel', lang)}
            </label>
            <select
              id="fin-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FinanceCategory)}
              className="w-full min-h-[48px] rounded-xl border border-stone-300 px-3 text-sm font-bold bg-white"
            >
              {(type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label={t('selectCropFilter', lang)}
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="min-h-[48px] rounded-xl border border-stone-300 px-2.5 text-sm font-bold bg-white"
            >
              <option value="general">{t('generalFarm', lang)}</option>
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name[lang]}
                </option>
              ))}
            </select>
            <select
              aria-label={t('qSeason', lang)}
              value={season}
              onChange={(e) => setSeason(e.target.value as Season)}
              className="min-h-[48px] rounded-xl border border-stone-300 px-2.5 text-sm font-bold bg-white"
            >
              <option value="kharif">{t('kharif', lang)}</option>
              <option value="rabi">{t('rabi', lang)}</option>
              <option value="summer">{t('summer', lang)}</option>
            </select>
          </div>

          <div>
            <label htmlFor="fin-note" className="block text-xs font-bold text-stone-700 mb-1">
              {t('noteLabel', lang)}
            </label>
            <input
              id="fin-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm bg-[#FBF9F2]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[52px] rounded-xl bg-[#166534] text-white font-bold text-base"
          >
            {t('saveEntryBtn', lang)}
          </button>
        </form>
      )}

      {/* Filters */}
      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label={t('allCropsFilter', lang)}
          value={filterCrop}
          onChange={(e) => setFilterCrop(e.target.value)}
          className="min-h-[44px] rounded-xl border border-stone-300 px-2.5 text-xs font-bold bg-white"
        >
          <option value="all">{t('allCropsFilter', lang)}</option>
          <option value="general">{t('generalFarm', lang)}</option>
          {CROPS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.name[lang]}
            </option>
          ))}
        </select>

        <select
          aria-label={t('allSeasons', lang)}
          value={filterSeason}
          onChange={(e) => setFilterSeason(e.target.value as Season | 'all')}
          className="min-h-[44px] rounded-xl border border-stone-300 px-2.5 text-xs font-bold bg-white"
        >
          <option value="all">{t('allSeasons', lang)}</option>
          <option value="kharif">{t('kharif', lang)}</option>
          <option value="rabi">{t('rabi', lang)}</option>
          <option value="summer">{t('summer', lang)}</option>
        </select>
      </div>

      {/* Entries List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200 p-5 text-center text-sm text-stone-600">
          {t('noFinanceYet', lang)}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const crop = CROPS.find((c) => c.id === item.cropId);
            return (
              <article
                key={item.id}
                className="rounded-2xl bg-white border border-stone-200 p-3.5 flex items-center justify-between gap-2 shadow-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                    <span>{getCategoryLabel(item.category)}</span>
                    <span className="text-xs font-semibold text-stone-500">
                      · {crop ? `${crop.emoji} ${crop.name[lang]}` : t('generalFarm', lang)}
                    </span>
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    {item.date} · {t(item.season, lang)}
                    {item.note ? ` · ${item.note}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-base font-bold tabular-nums ${
                      item.type === 'income' ? 'text-[#166534]' : 'text-red-800'
                    }`}
                  >
                    {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete entry"
                    onClick={() => onDeleteEntry(item.id)}
                    className="min-h-[40px] min-w-[40px] rounded-xl bg-stone-100 text-stone-600 hover:text-red-700 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
