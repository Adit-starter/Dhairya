import { CROPS } from '../data/crops';
import {
  CropData,
  CropRecommendation,
  LocalizedText,
  WizardInput,
} from '../types';

export function getTotalCostPerAcre(crop: CropData): number {
  const c = crop.costPerAcre;
  return c.seed + c.fertilizer + c.labour + c.irrigation + c.other;
}

/**
 * Transparent rule-based crop scoring engine.
 * Evaluates soil match, season match, water reliability/source, budget,
 * farmer goal, special limitations, and optional soil test data.
 * Changing inputs produces dynamically re-ranked recommendations.
 */
export function recommendCrops(input: WizardInput): CropRecommendation[] {
  const effectiveBudget = Math.min(
    input.budgetPerAcre || 25000,
    Math.max(input.seedFertilizerBudget * 2.4, 8000)
  );

  const results: CropRecommendation[] = CROPS.map((crop) => {
    let score = 50;
    const reasons: LocalizedText[] = [];
    const totalCost = getTotalCostPerAcre(crop);

    // 1. Season match (strong weight)
    if (crop.seasons.includes(input.season)) {
      score += 24;
      reasons.push({
        mr: 'तुमच्या निवडलेल्या हंगामासाठी हे पीक योग्य आहे.',
        hi: 'आपके चुने हुए मौसम के लिए यह फसल उपयुक्त है।',
        en: 'Matches your selected growing season.',
      });
    } else {
      score -= 35;
      reasons.push({
        mr: 'हा हंगाम या पिकासाठी मुख्य नाही — जोखीम जास्त राहू शकते.',
        hi: 'यह मौसम इस फसल के लिए मुख्य नहीं है — जोखिम अधिक है।',
        en: 'Off-season choice — carries higher weather risk.',
      });
    }

    // 2. Soil type match
    if (crop.suitableSoils.includes(input.soilType)) {
      score += 18;
      reasons.push({
        mr: 'तुमच्या जमिनीच्या प्रकारात हे पीक चांगले येते.',
        hi: 'आपकी मिट्टी के प्रकार में यह फसल अच्छी होती है।',
        en: 'Well suited to your farm soil type.',
      });
    } else {
      score -= 14;
    }

    // 3. Land condition penalty for waterlogged low-lying land on sensitive crops
    if (input.landCondition === 'low_lying' && (crop.id === 'onion' || crop.id === 'gram' || crop.id === 'tomato')) {
      score -= 10;
    }

    // 4. Water source & reliability match
    const hasLowWater =
      input.waterSource === 'rainfed' ||
      input.waterReliability === 'monsoon_only' ||
      input.limitation === 'low_water';

    const hasYearRoundWater =
      input.waterReliability === 'all_year' &&
      input.waterSource !== 'rainfed';

    if (hasLowWater) {
      if (crop.waterNeed === 'low') {
        score += 20;
        reasons.push({
          mr: 'कमी पाण्यातही हे पीक तग धरते.',
          hi: 'कम पानी में भी यह फसल अच्छी टिकती है।',
          en: 'Thrives even with limited water.',
        });
      } else if (crop.waterNeed === 'medium') {
        score += 4;
      } else {
        score -= 28;
        reasons.push({
          mr: 'या पिकाला भरपूर पाणी लागते; पाण्याची कमतरता भासू शकते.',
          hi: 'इस फसल को अधिक पानी चाहिए; पानी की कमी पड़ सकती है।',
          en: 'High water demand — risky with limited water.',
        });
      }
    } else if (hasYearRoundWater) {
      if (crop.waterNeed === 'high' || crop.waterNeed === 'medium') {
        score += 10;
      }
    } else {
      // till_winter reliability
      if (crop.waterNeed === 'high' && crop.durationDays > 150) {
        score -= 18;
      } else if (crop.waterNeed !== 'high') {
        score += 8;
      }
    }

    // Drip bonus for vegetables / cotton / sugarcane
    if (input.irrigationMethod === 'drip' && (crop.id === 'cotton' || crop.id === 'tomato' || crop.id === 'onion' || crop.id === 'sugarcane')) {
      score += 8;
    }

    // 5. Budget fit
    if (totalCost <= input.budgetPerAcre) {
      score += 12;
      reasons.push({
        mr: 'एकरी खर्च तुमच्या बजेटमध्ये बसतो.',
        hi: 'प्रति एकड़ खर्च आपके बजट में है।',
        en: 'Cost per acre fits within your budget.',
      });
    } else if (totalCost <= effectiveBudget * 1.2) {
      score -= 6;
    } else {
      score -= 22;
      reasons.push({
        mr: 'या पिकाचा लागवड खर्च तुमच्या बजेटपेक्षा जास्त आहे.',
        hi: 'इस फसल की लागत आपके बजट से अधिक है।',
        en: 'Cultivation cost exceeds your stated budget.',
      });
    }

    // 6. Farmer goal alignment
    const avgIncome = (crop.incomeRangePerAcre[0] + crop.incomeRangePerAcre[1]) / 2;
    if (input.goal === 'more_income') {
      if (avgIncome >= 40000) score += 12;
      else if (avgIncome >= 28000) score += 6;
    } else if (input.goal === 'save_water') {
      if (crop.waterNeed === 'low') score += 14;
      else if (crop.waterNeed === 'high') score -= 14;
    } else if (input.goal === 'low_cost') {
      if (totalCost <= 13000) score += 14;
      else if (totalCost >= 25000) score -= 12;
    } else if (input.goal === 'family_food') {
      if (crop.familyFoodCrop) {
        score += 16;
        reasons.push({
          mr: 'घरच्या खाण्यासाठी धान्य व प्रथिने मिळतात.',
          hi: 'परिवार के भोजन के लिए उपयोगी फसल है।',
          en: 'Provides staple food grain/protein for the family.',
        });
      }
    }

    // 7. Special limitations & experience
    if (input.limitation === 'low_budget' && totalCost > 16000) score -= 14;
    if (input.limitation === 'little_labour' && crop.labourNeed === 'high') score -= 14;
    if (input.limitation === 'little_labour' && crop.labourNeed === 'low') score += 8;

    if (input.experience === 'first_time' && crop.riskLevel === 'high') {
      score -= 12;
    } else if (input.experience === 'first_time' && crop.riskLevel === 'low') {
      score += 6;
    }

    // 8. Crop rotation bonus (avoid same previous crop)
    if (input.previousCrop && input.previousCrop === crop.id) {
      score -= 10;
    }

    // 9. Soil test nitrogen boost for legumes if nitrogen is low
    if (input.soilTestAvailable && input.soilNitrogen === 'low' && (crop.id === 'soybean' || crop.id === 'tur' || crop.id === 'gram' || crop.id === 'groundnut')) {
      score += 7;
      reasons.push({
        mr: 'नत्र कमी असल्याने द्विदल (शेंगवर्गीय) पीक माती सुधारते.',
        hi: 'नाइट्रोजन कम होने पर दलहनी फसल मिट्टी सुधारती है।',
        en: 'Legume crop helps restore low soil nitrogen naturally.',
      });
    }

    // 10. If farmer explicitly chose a crop, boost it slightly so it appears in top 3 while keeping honest suitability badge!
    if (input.selectionMode === 'choose' && input.chosenCropId === crop.id) {
      score += 18;
    }

    const clampedScore = Math.max(10, Math.min(100, score));
    const suitability: 'best' | 'good' | 'risky' =
      clampedScore >= 78 ? 'best' : clampedScore >= 56 ? 'good' : 'risky';

    // Practical resource-aware alternatives
    const practicalAlternatives: LocalizedText[] = [];
    if (input.irrigationMethod !== 'drip') {
      practicalAlternatives.push({
        mr: 'ठिबक नाही? एक सरी आड पाणी (Alternate Furrow) दिल्यास सुमारे ३०% पाणी वाचते.',
        hi: 'ड्रिप नहीं है? एक छोड़कर एक नाली में पानी देने से लगभग 30% पानी बचता है।',
        en: 'No drip? Use alternate-furrow irrigation to save about 30% water.',
      });
    }
    if (input.machineryAccess === 'none' || input.machineryAccess === 'manual') {
      practicalAlternatives.push({
        mr: 'स्वतःचा ट्रॅक्टर नाही? गावातील गट अवजारे केंद्रातून (CHC) भाड्याने पेरणी यंत्र घ्या म्हणजे मजुरी वाचते.',
        hi: 'खुद का ट्रैक्टर नहीं? नजदीकी यंत्र बैंक (CHC) से किराए पर बुवाई मशीन लें।',
        en: 'No tractor? Rent a seed drill from a nearby Custom Hiring Centre to cut labour cost.',
      });
    }
    if (input.limitation === 'low_budget' || input.budgetPerAcre <= 15000) {
      practicalAlternatives.push({
        mr: 'खर्च वाचवण्यासाठी घरचे प्रमाणित बियाणे तपासून वापरा आणि ५% निंबोळी अर्क घरच्या घरी बनवा.',
        hi: 'खर्च बचाने के लिए घर का स्वस्थ बीज जांचकर बोएं और 5% नीम अर्क घर पर बनाएं।',
        en: 'Cut cash spend by testing home-saved seed germination and making 5% neem extract at home.',
      });
    }
    if (!input.soilTestAvailable) {
      practicalAlternatives.push({
        mr: 'पुढील हंगामापूर्वी ₹५०–१०० मध्ये सरकारी माती तपासणी करून घ्या म्हणजे खतांचा अनावश्यक खर्च टळेल.',
        hi: 'अगले मौसम से पहले ₹50–100 में सरकारी मिट्टी जांच कराएं ताकि खाद का खर्च बचे।',
        en: 'Get a ₹50–100 government soil test before next season to avoid excess fertilizer spend.',
      });
    }

    return {
      crop,
      score: clampedScore,
      suitability,
      totalCostPerAcre: totalCost,
      reasons: reasons.slice(0, 3),
      practicalAlternatives,
    };
  });

  results.sort((a, b) => b.score - a.score);

  // If user explicitly picked a crop, guarantee it is ranked #1 (while keeping its honest suitability badge!) followed by top 2 alternatives
  if (input.selectionMode === 'choose' && input.chosenCropId) {
    const chosenIdx = results.findIndex((r) => r.crop.id === input.chosenCropId);
    if (chosenIdx > 0) {
      const [chosen] = results.splice(chosenIdx, 1);
      results.unshift(chosen);
    }
  }

  return results.slice(0, 3);
}
