import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  Maximize2,
  Mic,
  Save,
  Trash2,
  Wand2,
} from "lucide-react";
import type {
  ContentFormat,
  LanguageTone,
  PlatformTarget,
  ProductBriefInput,
  ProductionPackage,
  StudioProject,
} from "../types/studio";
import { PRODUCT_PRESETS } from "../data/seedProjects";
import {
  formatProductionExport,
  formatRupiah,
  validateProductBrief,
} from "../utils/studioLogic";

interface ProductionStudioViewProps {
  activeProject: StudioProject;
  resetSignal?: number;
  onProjectSaved: (project: StudioProject) => void;
  onOpenTeleprompter: (title: string, script: string) => void;
  onSendToVoiceStudio: (script: string, productName: string) => void;
  onNotify: (message: string) => void;
}

type OutputTab = "hooks" | "storyboard" | "caption" | "objections";

const PLATFORMS: PlatformTarget[] = ["TikTok", "Shopee", "Reels", "Shorts"];

const FORMATS: ContentFormat[] = [
  "Review Jujur (UGC)",
  "Masalah & Solusi",
  "Unboxing Cepat",
  "Perbandingan Produk",
  "Skrip Live Flash Sale",
];

const TONES: LanguageTone[] = [
  "Kasual & Relatable",
  "Edukatif & Terpercaya",
  "Hype Promo Mendesak",
  "Elegan Minimalis",
];

const DURATIONS = [30, 45, 60];

export function ProductionStudioView({
  activeProject,
  resetSignal = 0,
  onProjectSaved,
  onOpenTeleprompter,
  onSendToVoiceStudio,
  onNotify,
}: ProductionStudioViewProps) {
  const [brief, setBrief] = useState<ProductBriefInput>(activeProject.brief);
  const [output, setOutput] = useState<ProductionPackage>(activeProject.output);
  const [imageUrl, setImageUrl] = useState<string | undefined>(activeProject.imageUrl);
  const [uploadedBase64, setUploadedBase64] = useState<string | undefined>(undefined);
  const [uploadedMime, setUploadedMime] = useState<string | undefined>(undefined);
  const [imageBroken, setImageBroken] = useState(false);

  const [outputTab, setOutputTab] = useState<OutputTab>("hooks");
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    productName?: string;
    benefits?: string;
    priceIdr?: string;
  }>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const commissionPerItem = Math.round(
    (Math.max(0, brief.priceIdr) * Math.max(0, brief.commissionRatePct)) / 100
  );

  const applyPreset = (presetId: string) => {
    const found = PRODUCT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setBrief(found.brief);
    setImageUrl(found.imageUrl);
    setUploadedBase64(undefined);
    setUploadedMime(undefined);
    setImageBroken(false);
    setFieldErrors({});
    setApiError(null);
  };

  const resetToEmptyBrief = () => {
    setBrief({
      productName: "",
      category: "Skincare & Kecantikan",
      priceIdr: 99000,
      commissionRatePct: 10,
      promoText: "",
      benefits: "",
      targetAudience: "",
      platform: "TikTok",
      format: "Review Jujur (UGC)",
      tone: "Kasual & Relatable",
      durationSeconds: 45,
    });
    setImageUrl(undefined);
    setUploadedBase64(undefined);
    setUploadedMime(undefined);
    setImageBroken(false);
    setFieldErrors({});
    setApiError(null);
  };

  useEffect(() => {
    if (resetSignal > 0) {
      resetToEmptyBrief();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setApiError("File yang dipilih harus berupa gambar (JPG, PNG, atau WebP).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = dataUrl.indexOf(",");
      if (commaIdx > -1) {
        setUploadedBase64(dataUrl.slice(commaIdx + 1));
        setUploadedMime(file.type);
        setImageUrl(dataUrl);
        setImageBroken(false);
        setApiError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const validation = validateProductBrief(brief);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    setIsGenerating(true);

    try {
      const res = await fetch("/api/studio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: brief.productName,
          category: brief.category,
          priceText: formatRupiah(brief.priceIdr),
          promoText: brief.promoText,
          benefits: brief.benefits,
          targetAudience: brief.targetAudience,
          platform: brief.platform,
          format: brief.format,
          tone: brief.tone,
          durationSeconds: brief.durationSeconds,
          imageBase64: uploadedBase64,
          imageMimeType: uploadedMime,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.result) {
        throw new Error(data.error || "Gagal membuat paket produksi konten.");
      }

      const generated = data.result as ProductionPackage;
      setOutput(generated);

      const nowIso = new Date().toISOString();
      const newProject: StudioProject = {
        id: `proj-${Date.now()}`,
        createdAt: nowIso,
        updatedAt: nowIso,
        status: "Siap Rekam",
        imageUrl,
        brief: { ...brief },
        output: generated,
      };
      onProjectSaved(newProject);
      onNotify("Paket produksi berhasil dibuat dan disimpan ke Pustaka.");
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menghasilkan konten AI."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurrent = () => {
    const validation = validateProductBrief(brief);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    const nowIso = new Date().toISOString();
    onProjectSaved({
      id: `proj-${Date.now()}`,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: "Siap Rekam",
      imageUrl,
      brief: { ...brief },
      output,
    });
    onNotify("Proyek disimpan ke Pustaka Proyek.");
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      onNotify("Gagal menyalin teks ke papan klip.");
    }
  };

  const handleDownloadBrief = () => {
    const tempProject: StudioProject = {
      id: activeProject.id,
      createdAt: activeProject.createdAt,
      updatedAt: new Date().toISOString(),
      status: activeProject.status,
      imageUrl,
      brief,
      output,
    };
    const content = formatProductionExport(tempProject);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(brief.productName || "naskah-bayang-ai")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Studio Produksi Konten Afiliasi
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Susun hook 3 detik, storyboard adegan, naskah teleprompter, dan caption siap unggah dalam satu alur kerja.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
          {PRODUCT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="px-3 min-h-[36px] text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetToEmptyBrief}
            className="px-3 min-h-[36px] text-xs font-medium rounded-lg text-rose-700 dark:text-rose-300 hover:bg-white dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            Brief Kosong
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Brief Produk */}
        <form
          onSubmit={handleGenerate}
          noValidate
          className="lg:col-span-5 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Brief Produk & Target
            </h2>
            <span className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
              {formatRupiah(commissionPerItem)} / produk
            </span>
          </div>

          <div>
            <label
              htmlFor="brief-product-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Nama Produk *
            </label>
            <input
              id="brief-product-name"
              type="text"
              value={brief.productName}
              onChange={(e) => {
                setBrief({ ...brief, productName: e.target.value });
                if (fieldErrors.productName) setFieldErrors({ ...fieldErrors, productName: undefined });
              }}
              placeholder="Contoh: Serum Vitamin C 15% Brightening"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
            />
            {fieldErrors.productName && (
              <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.productName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="brief-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Kategori
              </label>
              <input
                id="brief-category"
                type="text"
                value={brief.category}
                onChange={(e) => setBrief({ ...brief, category: e.target.value })}
                placeholder="Skincare / Gadget / Rumah"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
            </div>

            <div>
              <label
                htmlFor="brief-promo"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Info Promo / Voucher
              </label>
              <input
                id="brief-promo"
                type="text"
                value={brief.promoText}
                onChange={(e) => setBrief({ ...brief, promoText: e.target.value })}
                placeholder="Diskon 30% + Gratis Ongkir"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="brief-price"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Harga Jual (Rp)
              </label>
              <input
                id="brief-price"
                type="number"
                min={0}
                step={1000}
                value={brief.priceIdr}
                onChange={(e) => setBrief({ ...brief, priceIdr: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
            </div>

            <div>
              <label
                htmlFor="brief-commission"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Komisi (%)
              </label>
              <input
                id="brief-commission"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={brief.commissionRatePct}
                onChange={(e) =>
                  setBrief({ ...brief, commissionRatePct: Math.max(0, Math.min(100, Number(e.target.value))) })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="brief-benefits"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Keunggulan Utama & Poin Jual *
            </label>
            <textarea
              id="brief-benefits"
              rows={3}
              value={brief.benefits}
              onChange={(e) => {
                setBrief({ ...brief, benefits: e.target.value });
                if (fieldErrors.benefits) setFieldErrors({ ...fieldErrors, benefits: undefined });
              }}
              placeholder="Tuliskan masalah yang diselesaikan, fitur unggulan, atau bukti pemakaian nyata..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
            />
            {fieldErrors.benefits && (
              <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.benefits}
              </p>
            )}
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Platform Target
            </span>
            <div className="grid grid-cols-4 gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
              {PLATFORMS.map((platform) => {
                const active = brief.platform === platform;
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => setBrief({ ...brief, platform })}
                    className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="brief-format"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Format Video
              </label>
              <select
                id="brief-format"
                value={brief.format}
                onChange={(e) => setBrief({ ...brief, format: e.target.value as ContentFormat })}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="brief-tone"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Gaya Bahasa
              </label>
              <select
                id="brief-tone"
                value={brief.tone}
                onChange={(e) => setBrief({ ...brief, tone: e.target.value as LanguageTone })}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Target Durasi
              </span>
              <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
                {DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setBrief({ ...brief, durationSeconds: sec })}
                    className={`min-h-[38px] rounded-lg text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap shrink-0 ${
                      brief.durationSeconds === sec
                        ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {sec} dtk
                  </button>
                ))}
              </div>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="brief-photo-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 text-xs font-medium text-slate-700 dark:text-slate-300 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>{imageUrl ? "Ganti Foto Produk" : "Unggah Foto Produk"}</span>
              </button>
            </div>
          </div>

          {imageUrl && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
              {!imageBroken ? (
                <img
                  src={imageUrl}
                  alt={brief.productName || "Pratinjau foto produk"}
                  referrerPolicy="no-referrer"
                  onError={() => setImageBroken(true)}
                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs text-slate-500 shrink-0">
                  Foto
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                  {uploadedBase64 ? "Foto produk siap dianalisis AI" : "Foto contoh produk aktif"}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Referensi visual untuk arahan kamera storyboard
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setImageUrl(undefined);
                  setUploadedBase64(undefined);
                  setUploadedMime(undefined);
                }}
                aria-label="Hapus foto produk"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300"
            >
              {apiError}
            </div>
          )}

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full min-h-[48px] px-5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyusun Paket Produksi...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Buat Paket Produksi</span>
              </>
            )}
          </button>
        </form>

        {/* Hasil Produksi Konten */}
        <section
          aria-label="Hasil Paket Produksi AI"
          className="lg:col-span-7 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
        >
          <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{brief.platform}</span>
                  <span aria-hidden="true">·</span>
                  <span>{brief.format}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{brief.durationSeconds} dtk</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
                    {formatRupiah(commissionPerItem)}/pcs
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenTeleprompter(
                        brief.productName || "Naskah Teleprompter",
                        output.fullVoiceoverScript
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Teleprompter</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveCurrent}
                    aria-label="Simpan proyek ke pustaka"
                    className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadBrief}
                    aria-label="Unduh naskah produksi sebagai file teks"
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                {brief.productName || "Paket Produksi Konten"}
              </h2>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {output.angleSummary}
            </p>

            <div
              role="tablist"
              aria-label="Bagian Paket Produksi"
              className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl overflow-x-auto"
            >
              {(
                [
                  { id: "hooks", label: "Hook 3 Detik" },
                  { id: "storyboard", label: "Storyboard" },
                  { id: "caption", label: "Caption & Skrip" },
                  { id: "objections", label: "Tanya Jawab" },
                ] as const
              ).map((tab) => {
                const active = outputTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setOutputTab(tab.id)}
                    className={`flex-1 min-w-fit px-3.5 min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {outputTab === "hooks" && (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {output.hooks.map((hook, idx) => {
                  const id = `hook-${idx}`;
                  return (
                    <div key={id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                          0{idx + 1}. {hook.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => copyText(id, hook.spokenLine)}
                          aria-label={`Salin ${hook.title}`}
                          className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                        >
                          {copiedId === id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === id ? "Tersalin" : "Salin"}</span>
                        </button>
                      </div>
                      <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        "{hook.spokenLine}"
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Arahan Visual: {hook.visualCue}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {outputTab === "storyboard" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {output.scenes.length} adegan berurutan siap rekam
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onSendToVoiceStudio(output.fullVoiceoverScript, brief.productName)
                    }
                    className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Mic className="w-3.5 h-3.5 text-rose-600" />
                    <span>Buat Sulih Suara AI</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {output.scenes.map((scene, idx) => (
                    <div key={`${scene.segment}-${idx}`} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          0{idx + 1}. {scene.segment}
                        </h3>
                        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {scene.timeRange}
                        </span>
                      </div>
                      <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                        "{scene.voiceover}"
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
                        <p>
                          <span className="font-medium text-slate-800 dark:text-slate-200">Kamera: </span>
                          {scene.cameraDirection}
                        </p>
                        <p>
                          <span className="font-medium text-slate-800 dark:text-slate-200">Teks Layar: </span>
                          {scene.onScreenText}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {outputTab === "caption" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Caption Unggahan & Hashtag
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "caption-all",
                          `${output.caption}\n\n${output.hashtags
                            .map((h) => (h.startsWith("#") ? h : `#${h}`))
                            .join(" ")}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      {copiedId === "caption-all" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === "caption-all" ? "Tersalin" : "Salin Caption"}</span>
                    </button>
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {output.caption}
                  </p>
                  <p className="text-xs font-mono text-rose-700 dark:text-rose-400">
                    {output.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Naskah Utuh Voiceover / Teleprompter
                    </h3>
                    <button
                      type="button"
                      onClick={() => copyText("full-script", output.fullVoiceoverScript)}
                      className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      {copiedId === "full-script" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === "full-script" ? "Tersalin" : "Salin Naskah"}</span>
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {output.fullVoiceoverScript}
                  </p>
                </div>
              </div>
            )}

            {outputTab === "objections" && (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {output.objections.map((item, idx) => (
                  <div key={`obj-${idx}`} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.question}
                      </h3>
                      <button
                        type="button"
                        onClick={() => copyText(`obj-${idx}`, item.answer)}
                        aria-label={`Salin jawaban ${idx + 1}`}
                        className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        {copiedId === `obj-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === `obj-${idx}` ? "Tersalin" : "Salin"}</span>
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
