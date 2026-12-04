import type {
  CalendarActivity,
  CalendarTaskCategory,
  CropData,
  LocalizedText,
  SavedCropPlan,
  VillageWeatherRecord,
} from '../types.ts';

function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

function inferStageCategory(stageId: string, textEn: string): CalendarTaskCategory {
  const lower = textEn.toLowerCase();
  if (stageId.endsWith('_1') || lower.includes('sow') || lower.includes('plant')) return 'sowing';
  if (lower.includes('harvest') || lower.includes('matur') || lower.includes('pick')) return 'harvest';
  if (lower.includes('irrigat') || lower.includes('water') || lower.includes('moist')) return 'irrigation';
  if (lower.includes('fertil') || lower.includes('urea') || lower.includes('dap') || lower.includes('potash')) {
    return 'fertilizer';
  }
  return 'maintenance';
}

export function buildFarmingCalendar(
  plans: SavedCropPlan[],
  crops: CropData[],
  weather: VillageWeatherRecord | null,
  todayISO: string = new Date().toISOString().slice(0, 10)
): {
  scheduledTasks: CalendarActivity[];
  weatherSuggestions: CalendarActivity[];
} {
  const scheduledTasks: CalendarActivity[] = [];
  const weatherSuggestions: CalendarActivity[] = [];

  for (const plan of plans) {
    const crop = crops.find((c) => c.id === plan.cropId);
    if (!crop) continue;

    const sowISO = plan.sowingDateISO || plan.createdAt.slice(0, 10);

    for (const stage of crop.stages) {
      const dateISO = addDaysISO(sowISO, Math.max(0, stage.dayStart - 1));
      const endDateISO = addDaysISO(sowISO, Math.max(0, stage.dayEnd - 1));
      const completed = plan.completedTaskIds.includes(stage.id);
      const isToday = todayISO >= dateISO && todayISO <= endDateISO;
      const inThreeDays = addDaysISO(todayISO, 7);
      const isUpcoming = !isToday && dateISO > todayISO && dateISO <= inThreeDays;
      const category = stage.category ?? inferStageCategory(stage.id, `${stage.stageName.en} ${stage.task.en}`);

      scheduledTasks.push({
        id: `${plan.id}_${stage.id}`,
        planId: plan.id,
        cropId: crop.id,
        cropName: crop.name,
        cropEmoji: crop.emoji,
        stageId: stage.id,
        stageName: stage.stageName,
        detail: stage.task,
        quantityNote: stage.quantityNote,
        dateISO,
        endDateISO,
        dayStart: stage.dayStart,
        dayEnd: stage.dayEnd,
        category,
        kind: 'scheduled',
        completed,
        isToday,
        isUpcoming,
      });

      // Weather-dependent suggestion if real forecast intersects or alerts are active
      if (weather && !completed) {
        const forecastIdx = weather.forecast.daily.time.findIndex((d) => d === dateISO);
        const rainSum =
          forecastIdx >= 0
            ? weather.forecast.daily.precipitation_sum[forecastIdx] ?? 0
            : weather.forecast.daily.precipitation_sum[0] ?? 0;
        const maxTemp =
          forecastIdx >= 0
            ? weather.forecast.daily.temperature_2m_max[forecastIdx] ?? 30
            : weather.forecast.daily.temperature_2m_max[0] ?? 30;

        let adjustment: LocalizedText | null = null;

        if ((category === 'fertilizer' || category === 'maintenance' || category === 'sowing') && rainSum >= 20) {
          adjustment = {
            mr: `हवामान सूचना: ${rainSum} मिमी पावसाची शक्यता आहे — खत/फवारणी पावसाचे पाणी ओसरल्यावर करा.`,
            hi: `मौसम सुझाव: ${rainSum} मिमी बारिश की संभावना है — खाद/छिड़काव बारिश थमने के बाद करें।`,
            en: `Weather adjustment: ${rainSum} mm rain forecast — delay spraying/top-dressing until rain passes.`,
          };
        } else if (category === 'irrigation' && rainSum >= 12) {
          adjustment = {
            mr: `हवामान सूचना: ${rainSum} मिमी पाऊस अपेक्षित आहे — सिंचनाचे पाणी वाचवून पाळी पुढे ढकला.`,
            hi: `मौसम सुझाव: ${rainSum} मिमी बारिश संभावित है — इस सिंचाई को रोककर पानी बचाएं।`,
            en: `Weather adjustment: ${rainSum} mm rain expected — skip or reduce irrigation to save water.`,
          };
        } else if (maxTemp >= 40 && (isToday || isUpcoming)) {
          adjustment = {
            mr: `उष्णतेचा सल्ला (${maxTemp}°C): हे काम सकाळी ८ च्या आधी किंवा संध्याकाळी ५ नंतर करा.`,
            hi: `गर्मी सलाह (${maxTemp}°C): यह काम सुबह 8 से पहले या शाम 5 के बाद करें।`,
            en: `Heat adjustment (${maxTemp}°C): Shift this activity before 8 AM or after 5 PM.`,
          };
        } else if (weather.alert.level === 'warning' && weather.alert.title.en.toLowerCase().includes('dry') && category === 'irrigation') {
          adjustment = {
            mr: 'कोरडा आठवडा: बाष्पीभवन टाळण्यासाठी एक सरी आड पाणी आणि पालापाचोळा आच्छादन करा.',
            hi: 'शुष्क सप्ताह: नमी बचाने के लिए एक छोड़कर एक नाली में सिंचाई व मल्चिंग करें।',
            en: 'Dry spell suggestion: Use alternate-furrow irrigation and mulch to retain soil moisture.',
          };
        }

        if (adjustment) {
          weatherSuggestions.push({
            id: `wx_${plan.id}_${stage.id}`,
            planId: plan.id,
            cropId: crop.id,
            cropName: crop.name,
            cropEmoji: crop.emoji,
            stageId: stage.id,
            stageName: stage.stageName,
            detail: adjustment,
            quantityNote: stage.quantityNote,
            dateISO: forecastIdx >= 0 ? dateISO : todayISO,
            endDateISO,
            dayStart: stage.dayStart,
            dayEnd: stage.dayEnd,
            category,
            kind: 'weather_adjusted',
            weatherNote: weather.alert.title,
            completed: false,
            isToday: true,
            isUpcoming: false,
          });
        }
      }
    }
  }

  scheduledTasks.sort((a, b) => a.dateISO.localeCompare(b.dateISO) || a.dayStart - b.dayStart);

  return { scheduledTasks, weatherSuggestions };
}
