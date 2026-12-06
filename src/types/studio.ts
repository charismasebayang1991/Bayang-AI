export type PlatformTarget = "TikTok" | "Shopee" | "Reels" | "Shorts";

export type ProjectStatus = "Draf" | "Siap Rekam" | "Tayang";

export type ContentFormat =
  | "Review Jujur (UGC)"
  | "Masalah & Solusi"
  | "Unboxing Cepat"
  | "Perbandingan Produk"
  | "Skrip Live Flash Sale";

export type LanguageTone =
  | "Kasual & Relatable"
  | "Edukatif & Terpercaya"
  | "Hype Promo Mendesak"
  | "Elegan Minimalis";

export interface ProductionHook {
  title: string;
  spokenLine: string;
  visualCue: string;
}

export interface StoryboardScene {
  segment: string;
  timeRange: string;
  cameraDirection: string;
  onScreenText: string;
  voiceover: string;
}

export interface ObjectionItem {
  question: string;
  answer: string;
}

export interface ProductionPackage {
  angleSummary: string;
  hooks: ProductionHook[];
  scenes: StoryboardScene[];
  fullVoiceoverScript: string;
  caption: string;
  hashtags: string[];
  objections: ObjectionItem[];
}

export interface ProductBriefInput {
  productName: string;
  category: string;
  priceIdr: number;
  commissionRatePct: number;
  promoText: string;
  benefits: string;
  targetAudience: string;
  platform: PlatformTarget;
  format: ContentFormat;
  tone: LanguageTone;
  durationSeconds: number;
}

export interface StudioProject {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: ProjectStatus;
  imageUrl?: string;
  brief: ProductBriefInput;
  output: ProductionPackage;
}

export interface CommissionInput {
  priceIdr: number;
  commissionRatePct: number;
  estimatedViews: number;
  ctrPct: number;
  conversionRatePct: number;
  videosPerMonth: number;
}

export interface CommissionProjection {
  commissionPerSale: number;
  estimatedClicks: number;
  estimatedOrdersPerVideo: number;
  estimatedRevenuePerVideo: number;
  monthlyOrders: number;
  monthlyCommissionIdr: number;
  effectiveRpmIdr: number;
}

export interface BriefValidationResult {
  valid: boolean;
  errors: {
    productName?: string;
    benefits?: string;
    priceIdr?: string;
  };
}
