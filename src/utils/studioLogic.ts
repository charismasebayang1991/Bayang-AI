import type {
  BriefValidationResult,
  CommissionInput,
  CommissionProjection,
  PlatformTarget,
  ProductBriefInput,
  ProjectStatus,
  StudioProject,
} from "../types/studio";

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")} jt`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")} rb`;
  }
  return Math.round(value).toLocaleString("id-ID");
}

export function calculateAffiliateProjection(input: CommissionInput): CommissionProjection {
  const price = Math.max(0, Number.isFinite(input.priceIdr) ? input.priceIdr : 0);
  const commRate = clampNumber(input.commissionRatePct, 0, 100);
  const views = Math.max(0, Number.isFinite(input.estimatedViews) ? input.estimatedViews : 0);
  const ctr = clampNumber(input.ctrPct, 0, 100);
  const cvr = clampNumber(input.conversionRatePct, 0, 100);
  const videos = clampNumber(Math.round(input.videosPerMonth), 1, 300);

  const commissionPerSale = Math.round(price * (commRate / 100));
  const estimatedClicks = views * (ctr / 100);
  const estimatedOrdersPerVideo = estimatedClicks * (cvr / 100);
  const estimatedRevenuePerVideo = Math.round(estimatedOrdersPerVideo * commissionPerSale);
  const monthlyOrders = estimatedOrdersPerVideo * videos;
  const monthlyCommissionIdr = Math.round(monthlyOrders * commissionPerSale);
  const effectiveRpmIdr = views > 0 ? Math.round((estimatedRevenuePerVideo / views) * 1000) : 0;

  return {
    commissionPerSale,
    estimatedClicks: Math.round(estimatedClicks),
    estimatedOrdersPerVideo: Number(estimatedOrdersPerVideo.toFixed(1)),
    estimatedRevenuePerVideo,
    monthlyOrders: Number(monthlyOrders.toFixed(1)),
    monthlyCommissionIdr,
    effectiveRpmIdr,
  };
}

export function validateProductBrief(brief: ProductBriefInput): BriefValidationResult {
  const errors: BriefValidationResult["errors"] = {};

  if (!brief.productName || brief.productName.trim().length < 2) {
    errors.productName = "Nama produk wajib diisi minimal 2 karakter.";
  }

  if (!brief.benefits || brief.benefits.trim().length < 5) {
    errors.benefits = "Tuliskan minimal satu keunggulan utama produk (min. 5 karakter).";
  }

  if (!Number.isFinite(brief.priceIdr) || brief.priceIdr < 0) {
    errors.priceIdr = "Harga produk harus berupa angka positif.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterProjects(
  projects: StudioProject[],
  options: {
    query?: string;
    platform?: PlatformTarget | "Semua";
    status?: ProjectStatus | "Semua";
  }
): StudioProject[] {
  const normalizedQuery = (options.query ?? "").trim().toLowerCase();
  const platformFilter = options.platform ?? "Semua";
  const statusFilter = options.status ?? "Semua";

  return projects.filter((project) => {
    if (platformFilter !== "Semua" && project.brief.platform !== platformFilter) {
      return false;
    }
    if (statusFilter !== "Semua" && project.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystack = [
      project.brief.productName,
      project.brief.category,
      project.brief.platform,
      project.output.angleSummary,
      project.output.caption,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function formatProductionExport(project: StudioProject): string {
  const { brief, output } = project;
  const lines: string[] = [
    `BAYANG AI — PAKET PRODUKSI KONTEN AFILIASI`,
    `================================================`,
    `Produk      : ${brief.productName}`,
    `Kategori    : ${brief.category}`,
    `Platform    : ${brief.platform} (${brief.format})`,
    `Status      : ${project.status}`,
    `Harga       : ${formatRupiah(brief.priceIdr)} | Komisi ${brief.commissionRatePct}%`,
    `Promo       : ${brief.promoText || "-"}`,
    ``,
    `STRATEGI ANGLE`,
    `${output.angleSummary}`,
    ``,
    `3 VARIASI HOOK (3 DETIK PERTAMA)`,
    ...output.hooks.map(
      (h, idx) => `${idx + 1}. [${h.title}] "${h.spokenLine}"\n   Visual: ${h.visualCue}`
    ),
    ``,
    `STORYBOARD ADEGAN`,
    ...output.scenes.map(
      (s, idx) =>
        `${idx + 1}. ${s.segment} (${s.timeRange})\n   Kamera: ${s.cameraDirection}\n   Teks Layar: ${s.onScreenText}\n   Narasi: "${s.voiceover}"`
    ),
    ``,
    `NASKAH TELEPROMPTER LENGKAP`,
    `${output.fullVoiceoverScript}`,
    ``,
    `CAPTION & HASHTAG`,
    `${output.caption}`,
    `${output.hashtags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ")}`,
  ];

  return lines.join("\n");
}
