import React, { useState } from 'react';
import {
  CalendarDays,
  CheckSquare,
  CloudRain,
  Plus,
  Sparkles,
  Square,
} from 'lucide-react';
import type { Language, SavedCropPlan, VillageWeatherRecord } from '../types';
import { t } from '../data/translations';
import { CROPS } from '../data/crops';
import { buildFarmingCalendar } from '../utils/calendar';
import { ListenButton } from '../components/ListenButton';

interface CalendarScreenProps {
  lang: Language;
  plans: SavedCropPlan[];
  weather: VillageWeatherRecord | null;
  onToggleTask: (planId: string, stageId: string) => void;
  onUpdateSowingDate: (planId: string, newDateISO: string) => void;
  onStartWizard: () => void;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  lang,
  plans,
  weather,
  onToggleTask,
  onUpdateSowingDate,
  onStartWizard,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'done'>('all');

  const { scheduledTasks, weatherSuggestions } = buildFarmingCalendar(plans, CROPS, weather);

  const visibleTasks = scheduledTasks.filter((item) => {
    if (filterStatus === 'pending') return !item.completed;
    if (filterStatus === 'done') return item.completed;
    return true;
  });

  const importantUpcoming = scheduledTasks.filter(
    (item) => !item.completed && (item.isToday || item.isUpcoming)
  );

  const spokenText =
    scheduledTasks.length === 0
      ? t('emptyMyCrops', lang)
      : `${t('calendarTitle', lang)}. ${importantUpcoming
          .slice(0, 3)
          .map((item) => `${item.cropName[lang]}: ${item.stageName[lang]} (${item.dateISO})`)
          .join('. ')}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">{t('calendarTitle', lang)}</h1>
        <ListenButton text={spokenText} lang={lang} compact />
      </div>

      {plans.length === 0 ? (
        <div className="rounded-3xl bg-white border border-stone-200 p-6 text-center space-y-4">
          <CalendarDays className="w-12 h-12 text-[#166534] mx-auto" />
          <p className="text-base text-stone-700 leading-relaxed">{t('emptyMyCrops', lang)}</p>
          <button
            type="button"
            onClick={onStartWizard}
            className="w-full min-h-[56px] rounded-2xl bg-[#166534] text-white font-bold flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>{t('createNewPlan', lang)}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Sowing Date Quick Control for Active Plans */}
          <section className="rounded-2xl bg-white border border-stone-200 p-3.5 space-y-2.5">
            {plans.map((plan) => {
              const crop = CROPS.find((c) => c.id === plan.cropId);
              if (!crop) return null;
              return (
                <div key={plan.id} className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-stone-900">
                    {crop.emoji} {crop.name[lang]} ({plan.acres} {t('acresUnit', lang)})
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                    <span>📅</span>
                    <input
                      type="date"
                      value={plan.sowingDateISO}
                      onChange={(e) => onUpdateSowingDate(plan.id, e.target.value)}
                      className="min-h-[38px] rounded-lg border border-stone-300 px-2 text-xs font-bold bg-[#FBF9F2]"
                    />
                  </label>
                </div>
              );
            })}
          </section>

          {/* Weather-Dependent Suggestions (Clearly Separated!) */}
          {weatherSuggestions.length > 0 && (
            <section
              aria-label={t('weatherSuggestionsGroup', lang)}
              className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-amber-950 font-bold text-base">
                <CloudRain className="w-5 h-5 text-amber-700 shrink-0" />
                <h2>{t('weatherSuggestionsGroup', lang)}</h2>
              </div>
              <div className="space-y-2">
                {weatherSuggestions.map((wx) => (
                  <div
                    key={wx.id}
                    className="rounded-xl bg-white border border-amber-200 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                      <span>
                        {wx.cropEmoji} {wx.cropName[lang]} · {wx.stageName[lang]}
                      </span>
                      <span>{wx.dateISO}</span>
                    </div>
                    <p className="text-sm font-semibold text-stone-800">{wx.detail[lang]}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Upcoming & Today Important Highlights */}
          {importantUpcoming.length > 0 && (
            <section className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#166534]">
                <Sparkles className="w-4 h-4" />
                <h2>{t('upcomingHighlights', lang)}</h2>
              </div>
              <div className="space-y-2">
                {importantUpcoming.slice(0, 3).map((item) => (
                  <div
                    key={`hi_${item.id}`}
                    className="rounded-xl bg-white border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="font-bold text-stone-900 truncate">
                      {item.cropEmoji} {item.stageName[lang]}
                    </span>
                    <span className="text-xs font-bold text-[#166534] shrink-0 tabular-nums">
                      {item.isToday ? '⭐ Today' : item.dateISO}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Status Filter Chips */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'all', label: t('allCrops', lang).split(' ')[0] || 'All' },
                { id: 'pending', label: t('markPendingLabel', lang) },
                { id: 'done', label: t('markDoneLabel', lang) },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`min-h-[44px] rounded-xl border-2 text-xs font-bold ${
                  filterStatus === f.id
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Scheduled Crop Plan Tasks */}
          <section
            aria-label={t('scheduledTasksGroup', lang)}
            className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-3"
          >
            <h2 className="text-base font-bold text-[#166534]">{t('scheduledTasksGroup', lang)}</h2>
            <div className="space-y-2.5">
              {visibleTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.planId, task.stageId)}
                  className={`w-full text-left rounded-2xl border-2 p-3.5 flex items-start gap-3 transition-colors ${
                    task.completed
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : task.isToday
                      ? 'bg-[#FBF9F2] border-[#166534]'
                      : 'bg-[#FBF9F2] border-stone-200'
                  }`}
                >
                  <div className="min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0">
                    {task.completed ? (
                      <CheckSquare className="w-7 h-7 text-[#166534]" />
                    ) : (
                      <Square className="w-7 h-7 text-stone-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#166534]">
                        {task.cropEmoji} {task.cropName[lang]} · {task.stageName[lang]}
                      </span>
                      <span className="text-xs font-bold text-stone-600 tabular-nums shrink-0">
                        {task.dateISO}
                      </span>
                    </div>
                    <p
                      className={`text-sm mt-1 leading-relaxed ${
                        task.completed ? 'line-through text-stone-500' : 'text-stone-800'
                      }`}
                    >
                      {task.detail[lang]}
                    </p>
                    <p className="text-xs font-semibold text-stone-500 mt-1">{task.quantityNote[lang]}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
