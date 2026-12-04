import { useCallback, useEffect, useState } from 'react';
import type {
  FarmerProfile,
  FinanceEntry,
  Language,
  SavedCropPlan,
  ScreenId,
  VillageWeatherRecord,
} from './types';
import { t } from './data/translations';
import {
  DEFAULT_PROFILE,
  cacheServerSnapshotToLocal,
  clearAllUserData,
  clearSessionLocalCache,
  deleteCropPlan,
  deleteFinanceEntry,
  getConsentAccepted,
  getFarmerProfile,
  getSavedFinanceEntries,
  getSavedLanguage,
  getSavedPlans,
  saveConsentAccepted,
  saveCropPlan,
  saveFarmerProfile,
  saveFinanceEntry,
  saveLanguage,
} from './services/storageService';
import {
  AuthResponsePayload,
  deleteAccountApi,
  fetchSessionApi,
  logoutFarmerApi,
  updateFarmProfileApi,
} from './services/apiClient';
import { fetchVillageWeather } from './services/weatherService';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { AppShell } from './components/AppShell';
import { SplashScreen } from './screens/SplashScreen';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MyFarmScreen } from './screens/MyFarmScreen';
import { WizardScreen } from './screens/WizardScreen';
import { CropCareScreen } from './screens/CropCareScreen';
import { CropHealthScreen } from './screens/CropHealthScreen';
import { WeatherScreen } from './screens/WeatherScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { ResourcesScreen } from './screens/ResourcesScreen';
import { FinanceScreen } from './screens/FinanceScreen';
import { SchemesScreen } from './screens/SchemesScreen';
import { AskScreen } from './screens/AskScreen';

export default function App() {
  const [lang, setLang] = useState<Language>(() => getSavedLanguage());
  const [consentGiven, setConsentGiven] = useState<boolean>(() => getConsentAccepted());
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const [screen, setScreen] = useState<ScreenId>('home');
  const [profile, setProfile] = useState<FarmerProfile>(DEFAULT_PROFILE);
  const [savedPlans, setSavedPlans] = useState<SavedCropPlan[]>([]);
  const [financeEntries, setFinanceEntries] = useState<FinanceEntry[]>([]);
  const [cropCareInitialId, setCropCareInitialId] = useState<string | undefined>(undefined);

  const [weather, setWeather] = useState<VillageWeatherRecord | null>(null);
  const [weatherFromCache, setWeatherFromCache] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const { isOnline, syncToast, pendingCount, syncStatus, triggerSync } = useOnlineStatus();

  const loadWeather = useCallback(async (villageId: string, force = false) => {
    const res = await fetchVillageWeather(villageId, force);
    setWeather(res.record);
    setWeatherFromCache(res.fromCache);
    setWeatherError(res.error ?? null);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLanguage(lang);
  }, [lang]);

  // Initialize authenticated session (server cookie if online, else cached offline snapshot)
  useEffect(() => {
    let active = true;
    (async () => {
      if (!consentGiven) {
        setAuthReady(true);
        return;
      }

      if (typeof navigator === 'undefined' || navigator.onLine) {
        try {
          const session = await fetchSessionApi();
          if (!active) return;
          if (session) {
            await cacheServerSnapshotToLocal(session);
            setProfile(session.profile);
            setSavedPlans(session.plans);
            setFinanceEntries(session.finance);
            setAuthenticated(true);
            setAuthReady(true);
            await loadWeather(session.profile.villageId);
            return;
          }
          setAuthenticated(false);
          setAuthReady(true);
          return;
        } catch {
          // Network unreachable despite navigator.onLine -> fall through to offline cache
        }
      }

      const [cachedProfile, cachedPlans, cachedFinance] = await Promise.all([
        getFarmerProfile(),
        getSavedPlans(),
        getSavedFinanceEntries(),
      ]);
      if (!active) return;
      if (cachedProfile && cachedProfile.id) {
        setProfile(cachedProfile);
        setSavedPlans(cachedPlans);
        setFinanceEntries(cachedFinance);
        setAuthenticated(true);
        setAuthReady(true);
        await loadWeather(cachedProfile.villageId);
      } else {
        setAuthenticated(false);
        setAuthReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [consentGiven, loadWeather]);

  const handleAcceptConsent = () => {
    saveConsentAccepted(true);
    setConsentGiven(true);
  };

  const handleAuthenticated = async (data: AuthResponsePayload) => {
    await cacheServerSnapshotToLocal(data);
    setProfile(data.profile);
    setSavedPlans(data.plans);
    setFinanceEntries(data.finance);
    setAuthenticated(true);
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    await loadWeather(data.profile.villageId, true);
  };

  const handleNavigate = (target: ScreenId) => {
    setScreen(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSavePlan = async (plan: SavedCropPlan) => {
    await saveCropPlan(plan);
    setSavedPlans((prev) => [plan, ...prev]);
    setScreen('calendar');
    if (isOnline) {
      void triggerSync();
    }
  };

  const handleTogglePlanTask = async (planId: string, stageId: string) => {
    const target = savedPlans.find((p) => p.id === planId);
    if (!target) return;
    const exists = target.completedTaskIds.includes(stageId);
    const updated: SavedCropPlan = {
      ...target,
      completedTaskIds: exists
        ? target.completedTaskIds.filter((id) => id !== stageId)
        : [...target.completedTaskIds, stageId],
    };
    await saveCropPlan(updated);
    setSavedPlans((prev) => prev.map((p) => (p.id === planId ? updated : p)));
    if (isOnline) void triggerSync();
  };

  const handleUpdateSowingDate = async (planId: string, newDateISO: string) => {
    const target = savedPlans.find((p) => p.id === planId);
    if (!target || !newDateISO) return;
    const updated: SavedCropPlan = { ...target, sowingDateISO: newDateISO };
    await saveCropPlan(updated);
    setSavedPlans((prev) => prev.map((p) => (p.id === planId ? updated : p)));
    if (isOnline) void triggerSync();
  };

  const handleDeletePlan = async (planId: string) => {
    await deleteCropPlan(planId);
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
    if (isOnline) void triggerSync();
  };

  const handleSaveProfile = async (updated: FarmerProfile) => {
    if (isOnline) {
      try {
        const serverSaved = await updateFarmProfileApi(updated);
        await saveFarmerProfile(serverSaved, false);
        setProfile(serverSaved);
        return;
      } catch {
        // Fall through to offline queue
      }
    }
    await saveFarmerProfile(updated, true);
    setProfile(updated);
  };

  const handleVillageCorrected = async (updated: FarmerProfile) => {
    await saveFarmerProfile(updated, false);
    setProfile(updated);
    await loadWeather(updated.villageId, true);
  };

  const handleAddFinanceEntry = async (entry: FinanceEntry) => {
    await saveFinanceEntry(entry);
    setFinanceEntries((prev) => [entry, ...prev]);
    if (isOnline) void triggerSync();
  };

  const handleDeleteFinanceEntry = async (id: string) => {
    await deleteFinanceEntry(id);
    setFinanceEntries((prev) => prev.filter((e) => e.id !== id));
    if (isOnline) void triggerSync();
  };

  const handleLogout = async () => {
    await logoutFarmerApi();
    await clearSessionLocalCache();
    setProfile(DEFAULT_PROFILE);
    setSavedPlans([]);
    setFinanceEntries([]);
    setWeather(null);
    setAuthenticated(false);
    setScreen('home');
  };

  const handleDeleteAllData = async () => {
    if (isOnline) {
      try {
        await deleteAccountApi();
      } catch {
        // continue local clear
      }
    }
    await clearAllUserData();
    setProfile(DEFAULT_PROFILE);
    setSavedPlans([]);
    setFinanceEntries([]);
    setWeather(null);
    setLang('mr');
    setAuthenticated(false);
    setConsentGiven(false);
    setScreen('splash');
  };

  if (!consentGiven) {
    return (
      <SplashScreen
        lang={lang}
        onSelectLang={setLang}
        onAcceptConsent={handleAcceptConsent}
      />
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-dvh w-full bg-[#e8e3d5] flex items-center justify-center">
        <div className="rounded-2xl bg-[#FBF9F2] px-6 py-4 text-lg font-bold text-[#166534] shadow">
          {t('appSubtitle', lang)}…
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AuthScreen
        lang={lang}
        isOnline={isOnline}
        onSelectLang={setLang}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const pageTitleMap: Partial<Record<ScreenId, string>> = {
    my_farm: t('secMyFarm', lang),
    wizard: lang === 'mr' ? 'पीक नियोजन' : lang === 'hi' ? 'फसल योजना' : 'Crop Plan',
    crop_care: lang === 'mr' ? 'पीक निगा' : lang === 'hi' ? 'फसल देखभाल' : 'Crop Care',
    health: t('tileHealth', lang).split(' (')[0],
    weather: t('navWeather', lang),
    calendar: lang === 'mr' ? 'दिनदर्शिका' : lang === 'hi' ? 'कैलेंडर' : 'Calendar',
    resources: lang === 'mr' ? 'साधने व माती' : lang === 'hi' ? 'साधन व मिट्टी' : 'Resources',
    finance: lang === 'mr' ? 'हिशेब' : lang === 'hi' ? 'हिसाब' : 'Finance',
    schemes: t('secSchemes', lang),
    ask: t('askTitle', lang),
  };

  return (
    <AppShell
      lang={lang}
      onChangeLang={setLang}
      activeScreen={screen}
      onNavigate={handleNavigate}
      canGoBack={screen !== 'home'}
      onBack={() => handleNavigate('home')}
      pageTitle={pageTitleMap[screen]}
      isOnline={isOnline}
      syncStatus={syncStatus}
      pendingCount={pendingCount}
      onTriggerSync={triggerSync}
      syncToast={syncToast}
    >
      {screen === 'home' && (
        <HomeScreen
          lang={lang}
          profile={profile}
          weather={weather}
          weatherFromCache={weatherFromCache}
          savedPlans={savedPlans}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'my_farm' && (
        <MyFarmScreen
          lang={lang}
          isOnline={isOnline}
          onChangeLang={setLang}
          profile={profile}
          plans={savedPlans}
          onSaveProfile={handleSaveProfile}
          onVillageCorrected={handleVillageCorrected}
          onDeletePlan={handleDeletePlan}
          onStartWizard={() => handleNavigate('wizard')}
          onOpenCropCare={(cropId) => {
            setCropCareInitialId(cropId);
            handleNavigate('crop_care');
          }}
          onOpenCalendar={() => handleNavigate('calendar')}
          onLogout={handleLogout}
          onDeleteAllData={handleDeleteAllData}
        />
      )}

      {screen === 'wizard' && (
        <WizardScreen
          lang={lang}
          isOnline={isOnline}
          initialProfile={profile}
          weather={weather}
          onSavePlan={handleSavePlan}
          onOpenSchemes={() => handleNavigate('schemes')}
          onCancel={() => handleNavigate('home')}
        />
      )}

      {screen === 'crop_care' && (
        <CropCareScreen
          lang={lang}
          profile={profile}
          savedPlans={savedPlans}
          weather={weather}
          initialCropId={cropCareInitialId}
        />
      )}

      {screen === 'health' && <CropHealthScreen lang={lang} isOnline={isOnline} />}

      {screen === 'weather' && (
        <WeatherScreen
          lang={lang}
          districtId={profile.districtId}
          talukaId={profile.talukaId}
          villageId={profile.villageId}
          weather={weather}
          weatherError={weatherError}
          fromCache={weatherFromCache}
          isOnline={isOnline}
          onRefresh={() => loadWeather(profile.villageId, true)}
        />
      )}

      {screen === 'calendar' && (
        <CalendarScreen
          lang={lang}
          plans={savedPlans}
          weather={weather}
          onToggleTask={handleTogglePlanTask}
          onUpdateSowingDate={handleUpdateSowingDate}
          onStartWizard={() => handleNavigate('wizard')}
        />
      )}

      {screen === 'resources' && (
        <ResourcesScreen lang={lang} isOnline={isOnline} districtId={profile.districtId} />
      )}

      {screen === 'finance' && (
        <FinanceScreen
          lang={lang}
          entries={financeEntries}
          onAddEntry={handleAddFinanceEntry}
          onDeleteEntry={handleDeleteFinanceEntry}
        />
      )}

      {screen === 'schemes' && <SchemesScreen lang={lang} />}

      {screen === 'ask' && <AskScreen lang={lang} />}
    </AppShell>
  );
}
