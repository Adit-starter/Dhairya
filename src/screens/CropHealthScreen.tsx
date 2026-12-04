import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  ImageOff,
  ImagePlus,
  Phone,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import type { DiseaseDetectionResult, Language } from '../types';
import { t } from '../data/translations';
import { PESTS } from '../data/pests';
import { CROPS } from '../data/crops';
import { KRISHI_HELPLINE_DEMO } from '../data/resources';
import { detectCropDiseaseApi } from '../services/apiClient';
import {
  getVerifiedPestImageUrl,
  matchVerifiedDiseaseVisual,
} from '../utils/diseaseVisuals';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

interface CropHealthScreenProps {
  lang: Language;
  isOnline: boolean;
}

function resizeImageToJpegBase64(
  source: HTMLImageElement | HTMLVideoElement,
  width: number,
  height: number
): { dataUrl: string; base64: string; mimeType: string } {
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(source, 0, 0, targetW, targetH);
  }
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const base64 = dataUrl.split(',')[1] || '';
  return { dataUrl, base64, mimeType: 'image/jpeg' };
}

export const CropHealthScreen: React.FC<CropHealthScreenProps> = ({ lang, isOnline }) => {
  const [selectedCrop, setSelectedCrop] = useState<string>('all');

  // Camera & Gallery Disease Detection State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [cropHint, setCropHint] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseDetectionResult | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const markImageBroken = (key: string) => {
    setBrokenImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, []);

  const handleOpenCamera = async () => {
    setCameraError(null);
    setScanError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        lang === 'mr'
          ? 'थेट कॅमेरा उपलब्ध नाही — कृपया खालील बटणाने कॅमेरा/गॅलरीतून फोटो निवडा.'
          : lang === 'hi'
          ? 'लाइव कैमरा उपलब्ध नहीं — नीचे से फोटो चुनें।'
          : 'Live camera preview unavailable — use Gallery/Camera upload below.'
      );
      fileInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        lang === 'mr'
          ? 'कॅमेरा परवानगी नाकारली आहे. गॅलरीतून फोटो अपलोड करा.'
          : lang === 'hi'
          ? 'कैमरा अनुमति नहीं मिली। गैलरी से फोटो अपलोड करें।'
          : 'Camera permission unavailable. Please upload a photo from your gallery.'
      );
    }
  };

  const handleCaptureSnapshot = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const { dataUrl, base64, mimeType } = resizeImageToJpegBase64(
      video,
      video.videoWidth,
      video.videoHeight
    );
    setPreviewUrl(dataUrl);
    setImageBase64(base64);
    setImageMime(mimeType);
    setResult(null);
    setScanError(null);
    stopCamera();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    setResult(null);
    stopCamera();

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const resized = resizeImageToJpegBase64(img, img.width, img.height);
        setPreviewUrl(resized.dataUrl);
        setImageBase64(resized.base64);
        setImageMime(resized.mimeType);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzePhoto = async () => {
    if (!imageBase64 || analyzing) return;
    if (!isOnline) {
      setScanError(t('aiOfflineNotice', lang));
      return;
    }
    setAnalyzing(true);
    setScanError(null);
    try {
      const res = await detectCropDiseaseApi({
        imageBase64,
        mimeType: imageMime,
        lang,
        cropHint: cropHint || undefined,
      });
      setResult(res);
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : t('aiOfflineNotice', lang)
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const uniqueCrops = Array.from(
    new Map(PESTS.map((p) => [p.cropId, { id: p.cropId, name: p.cropName[lang] }])).values()
  );
  const visiblePests =
    selectedCrop === 'all' ? PESTS : PESTS.filter((p) => p.cropId === selectedCrop);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-stone-900">{t('healthTitle', lang)}</h1>

      {/* AI Camera & Gallery Crop Disease Detection Card */}
      <section className="rounded-3xl bg-white border-2 border-[#166534]/30 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#166534]" />
            <h2 className="text-lg font-bold text-[#166534]">{t('scanCropTitle', lang)}</h2>
          </div>
        </div>

        {!isOnline && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm font-bold text-amber-950 flex items-start gap-2">
            <WifiOff className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{t('aiOfflineNotice', lang)}</span>
          </div>
        )}

        <div>
          <label htmlFor="scan-crop-hint" className="block text-xs font-bold text-stone-600 mb-1">
            {t('selectCropFilter', lang)}
          </label>
          <select
            id="scan-crop-hint"
            value={cropHint}
            onChange={(e) => setCropHint(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm font-bold bg-[#FBF9F2]"
          >
            <option value="">{t('allCrops', lang)}</option>
            {CROPS.map((c) => (
              <option key={c.id} value={c.name.en}>
                {c.emoji} {c.name[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleOpenCamera}
            className="min-h-[56px] px-3 rounded-2xl bg-[#166534] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <Camera className="w-5 h-5 shrink-0" />
            <span>{t('openCameraBtn', lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[56px] px-3 rounded-2xl border-2 border-[#166534] bg-emerald-50 text-[#166534] font-bold text-sm flex items-center justify-center gap-2"
          >
            <ImagePlus className="w-5 h-5 shrink-0" />
            <span>{t('uploadGalleryBtn', lang)}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {cameraError && (
          <p className="text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
            {cameraError}
          </p>
        )}

        {/* Live Camera Video */}
        {cameraActive && (
          <div className="space-y-2.5">
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={stopCamera}
                aria-label="Close camera"
                className="absolute top-2 right-2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleCaptureSnapshot}
              className="w-full min-h-[56px] rounded-2xl bg-amber-600 text-white font-bold text-base flex items-center justify-center gap-2"
            >
              <Camera className="w-5 h-5" />
              <span>{t('capturePhotoBtn', lang)}</span>
            </button>
          </div>
        )}

        {/* Captured / Uploaded Photo Preview */}
        {previewUrl && !cameraActive && (
          <div className="space-y-2.5">
            <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
              <img
                src={previewUrl}
                alt="Selected crop leaf"
                className="w-full max-h-64 object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(null);
                  setImageBase64(null);
                  setResult(null);
                  setScanError(null);
                }}
                aria-label="Clear photo"
                className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={analyzing || !isOnline}
              onClick={handleAnalyzePhoto}
              className="w-full min-h-[56px] rounded-2xl bg-[#166534] text-white font-bold text-base disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {analyzing && <RefreshCw className="w-5 h-5 animate-spin" />}
              <span>{analyzing ? t('analyzingPhoto', lang) : t('analyzePhotoBtn', lang)}</span>
            </button>
          </div>
        )}

        {/* Honest Error / API Unavailable Message */}
        {scanError && (
          <div
            role="alert"
            className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm font-bold text-amber-950 flex items-start gap-2"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{scanError}</span>
          </div>
        )}

        {/* AI Disease Detection Result */}
        {result && (() => {
          const matchedVisual = matchVerifiedDiseaseVisual(
            result.cropDetected,
            result.diseaseName,
            result.isHealthy
          );
          const matchedPest = matchedVisual
            ? PESTS.find((p) => p.id === matchedVisual.pestId)
            : undefined;
          const resultPhotoUrl =
            matchedVisual && !brokenImages[`ai_${matchedVisual.pestId}`]
              ? matchedVisual.imageUrl
              : null;
          const shortSymptom =
            result.symptoms[0] || matchedPest?.symptoms[0]?.[lang] || '';

          return (
            <div className="rounded-2xl border-2 border-stone-200 bg-[#FBF9F2] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#166534]">
                  {result.cropDetected || 'Crop Scan'} · {t('confidenceLabel', lang)}: {result.confidence}%
                </div>
                <ListenButton
                  text={`${result.diseaseName}. ${t('confidenceLabel', lang)} ${result.confidence}%. ${result.symptoms.join('. ')}. ${result.prevention.join('. ')}. ${result.expertAdvice}`}
                  lang={lang}
                  compact
                />
              </div>

              {/* Disease Photo + Name + Visible Symptoms Row */}
              <div className="flex items-start gap-3">
                {resultPhotoUrl ? (
                  <div className="w-32 shrink-0 space-y-1">
                    <div className="w-32 h-24 rounded-xl overflow-hidden border border-stone-300 bg-stone-100 shadow-sm">
                      <img
                        src={resultPhotoUrl}
                        alt={`${result.cropDetected} - ${result.diseaseName}`}
                        referrerPolicy="no-referrer"
                        onError={() => matchedVisual && markImageBroken(`ai_${matchedVisual.pestId}`)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-[11px] font-semibold text-stone-600 leading-tight text-center">
                      {t('diseasePhotoReferenceLabel', lang)}
                    </div>
                  </div>
                ) : (
                  <div className="w-28 h-24 rounded-xl border border-stone-300 bg-white flex flex-col items-center justify-center p-2 text-center shrink-0">
                    {result.isHealthy ? (
                      <CheckCircle2 className="w-7 h-7 text-emerald-700 mb-1" />
                    ) : (
                      <ImageOff className="w-6 h-6 text-stone-500 mb-1" />
                    )}
                    <span className="text-[11px] font-bold text-stone-600 leading-tight">
                      {result.isHealthy
                        ? result.cropDetected || 'Healthy'
                        : t('diseasePhotoUnavailable', lang)}
                    </span>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-stone-900 leading-snug">
                    {result.diseaseName}
                  </h3>
                  {shortSymptom && (
                    <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-snug">
                      <span className="font-bold text-red-900">
                        {t('visibleSymptomsLabel', lang)}:{' '}
                      </span>
                      {shortSymptom}
                    </p>
                  )}
                </div>
              </div>

            {/* Confidence Meter */}
            <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  result.uncertain ? 'bg-amber-500' : result.isHealthy ? 'bg-emerald-600' : 'bg-[#166534]'
                }`}
                style={{ width: `${result.confidence}%` }}
              />
            </div>

            {result.uncertain && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm font-bold text-amber-950 flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
                <span>{t('uncertainWarning', lang)}</span>
              </div>
            )}

            {result.isHealthy && !result.uncertain && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-bold text-[#166534] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{result.expertAdvice}</span>
              </div>
            )}

            {result.symptoms.length > 0 && (
              <div>
                <div className="text-sm font-bold text-red-900 mb-1">🔍 {t('symptomsLabel', lang)}</div>
                <ul className="list-disc pl-5 text-sm text-stone-800 space-y-0.5">
                  {result.symptoms.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.prevention.length > 0 && (
              <div>
                <div className="text-sm font-bold text-[#166534] mb-1">🛡️ {t('preventionLabel', lang)}</div>
                <ul className="list-disc pl-5 text-sm text-stone-800 space-y-0.5">
                  {result.prevention.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.immediateAction.length > 0 && (
              <div>
                <div className="text-sm font-bold text-stone-900 mb-1">✅ {t('actionLabel', lang)}</div>
                <ul className="list-disc pl-5 text-sm text-stone-800 space-y-0.5">
                  {result.immediateAction.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.expertAdvice && (
              <p className="text-xs font-semibold text-stone-700 bg-white rounded-xl p-2.5 border border-stone-200">
                👨‍🌾 {result.expertAdvice}
              </p>
            )}
            </div>
          );
        })()}
      </section>

      {/* Krishi Helpline */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 space-y-2.5">
        <p className="text-base font-bold text-amber-950">{t('seriousProblemNote', lang)}</p>
        <a
          href={`tel:${KRISHI_HELPLINE_DEMO.phone}`}
          className="w-full min-h-[54px] rounded-xl bg-[#166534] text-white font-bold flex items-center justify-center gap-2 shadow-sm"
        >
          <Phone className="w-5 h-5" />
          <span>
            {KRISHI_HELPLINE_DEMO.name[lang]} · {KRISHI_HELPLINE_DEMO.displayPhone}
          </span>
        </a>
      </div>

      {/* Offline Verified Reference Library */}
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('selectCropFilter', lang)}>
        <button
          type="button"
          onClick={() => setSelectedCrop('all')}
          className={`min-h-[44px] px-4 rounded-xl border-2 text-sm font-bold transition-colors ${
            selectedCrop === 'all'
              ? 'bg-[#166534] text-white border-[#166534]'
              : 'bg-white text-stone-800 border-stone-200'
          }`}
        >
          {t('allCrops', lang)}
        </button>
        {uniqueCrops.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCrop(c.id)}
            className={`min-h-[44px] px-4 rounded-xl border-2 text-sm font-bold transition-colors ${
              selectedCrop === c.id
                ? 'bg-[#166534] text-white border-[#166534]'
                : 'bg-white text-stone-800 border-stone-200'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visiblePests.map((pest) => {
          const speakText = `${pest.cropName[lang]} - ${pest.name[lang]}. ${pest.symptoms
            .map((s) => s[lang])
            .join(' ')} ${pest.prevention.map((s) => s[lang]).join(' ')}`;
          const verifiedPhotoUrl = !brokenImages[pest.id]
            ? getVerifiedPestImageUrl(pest.id)
            : null;
          const shortSymptomSummary = pest.symptoms[0]?.[lang] ?? '';

          return (
            <article
              key={pest.id}
              data-testid={`pest-card-${pest.id}`}
              className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534] bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
                  <span aria-hidden="true">{pest.emoji}</span>
                  <span>{pest.cropName[lang]}</span>
                </div>
                <ListenButton text={speakText} lang={lang} compact />
              </div>

              {/* Paired Photograph + Disease Name + Visible Symptom Summary */}
              <div className="flex items-start gap-3">
                {verifiedPhotoUrl ? (
                  <div className="w-32 h-24 sm:w-36 sm:h-[108px] rounded-xl overflow-hidden border border-stone-300 bg-stone-100 shrink-0 shadow-sm">
                    <img
                      src={verifiedPhotoUrl}
                      alt={`${pest.cropName[lang]} - ${pest.name[lang]}`}
                      referrerPolicy="no-referrer"
                      onError={() => markImageBroken(pest.id)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    data-testid={`pest-fallback-${pest.id}`}
                    className="w-32 h-24 sm:w-36 sm:h-[108px] rounded-xl border border-stone-200 bg-[#FBF9F2] flex flex-col items-center justify-center p-2 text-center shrink-0"
                  >
                    <span className="text-2xl leading-none mb-1" aria-hidden="true">
                      {pest.emoji}
                    </span>
                    <span className="text-[11px] font-bold text-stone-600 leading-tight">
                      {t('diseasePhotoUnavailable', lang)}
                    </span>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-stone-900 leading-snug">
                    {pest.name[lang]}
                  </h2>
                  {shortSymptomSummary && (
                    <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-snug">
                      <span className="font-bold text-red-900">
                        {t('visibleSymptomsLabel', lang)}:{' '}
                      </span>
                      {shortSymptomSummary}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 text-base">
                <div className="rounded-xl bg-[#FBF9F2] p-3 border border-stone-200">
                  <div className="text-sm font-bold text-red-900 mb-1">🔍 {t('symptomsLabel', lang)}</div>
                  <ul className="list-disc pl-5 space-y-1 text-stone-800 text-sm">
                    {pest.symptoms.map((s, i) => (
                      <li key={i}>{s[lang]}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-emerald-50/50 p-3 border border-emerald-200">
                  <div className="text-sm font-bold text-[#166534] mb-1">🛡️ {t('preventionLabel', lang)}</div>
                  <ul className="list-disc pl-5 space-y-1 text-stone-800 text-sm">
                    {pest.prevention.map((s, i) => (
                      <li key={i}>{s[lang]}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-white p-3 border border-stone-200">
                  <div className="text-sm font-bold text-stone-900 mb-1">✅ {t('actionLabel', lang)}</div>
                  <ul className="list-disc pl-5 space-y-1 text-stone-800 text-sm">
                    {pest.action.map((s, i) => (
                      <li key={i}>{s[lang]}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <SourceFooter
                source={pest.source[lang]}
                lastReviewed={pest.lastReviewed}
                showExpertButton
                lang={lang}
              />
            </article>
          );
        })}
      </div>
    </div>
  );
};
