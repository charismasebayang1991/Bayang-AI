import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateAffiliateProjection,
  filterProjects,
  formatCompactNumber,
  formatProductionExport,
  formatRupiah,
  validateProductBrief,
} from "./studioLogic";
import { SEED_PROJECTS } from "../data/seedProjects";

test("calculateAffiliateProjection computes commission per sale and monthly total accurately", () => {
  const result = calculateAffiliateProjection({
    priceIdr: 100000,
    commissionRatePct: 10,
    estimatedViews: 10000,
    ctrPct: 5,
    conversionRatePct: 4,
    videosPerMonth: 15,
  });

  assert.equal(result.commissionPerSale, 10000);
  assert.equal(result.estimatedClicks, 500);
  assert.equal(result.estimatedOrdersPerVideo, 20);
  assert.equal(result.estimatedRevenuePerVideo, 200000);
  assert.equal(result.monthlyOrders, 300);
  assert.equal(result.monthlyCommissionIdr, 3000000);
  assert.equal(result.effectiveRpmIdr, 20000);
});

test("calculateAffiliateProjection handles zero views and out-of-range percentages safely", () => {
  const result = calculateAffiliateProjection({
    priceIdr: -5000,
    commissionRatePct: 150,
    estimatedViews: 0,
    ctrPct: -3,
    conversionRatePct: 10,
    videosPerMonth: 0,
  });

  assert.equal(result.commissionPerSale, 0);
  assert.equal(result.estimatedClicks, 0);
  assert.equal(result.effectiveRpmIdr, 0);
  assert.equal(result.monthlyCommissionIdr, 0);
});

test("validateProductBrief rejects empty required fields without silent fallback", () => {
  const invalid = validateProductBrief({
    productName: " ",
    category: "Skincare",
    priceIdr: 89000,
    commissionRatePct: 12,
    promoText: "",
    benefits: "ok",
    targetAudience: "",
    platform: "TikTok",
    format: "Review Jujur (UGC)",
    tone: "Kasual & Relatable",
    durationSeconds: 30,
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.productName);
  assert.ok(invalid.errors.benefits);
});

test("filterProjects filters by platform, status, and Indonesian search query", () => {
  const onlyTikTok = filterProjects(SEED_PROJECTS, { platform: "TikTok" });
  assert.equal(onlyTikTok.every((p) => p.brief.platform === "TikTok"), true);

  const serumSearch = filterProjects(SEED_PROJECTS, { query: "serum" });
  assert.equal(serumSearch.length, 1);
  assert.match(serumSearch[0].brief.productName, /Serum/i);

  const emptyMatch = filterProjects(SEED_PROJECTS, { query: "produk-tidak-ada-xyz" });
  assert.equal(emptyMatch.length, 0);
});

test("formatRupiah and formatCompactNumber format Indonesian units cleanly", () => {
  assert.equal(formatRupiah(125000), "Rp 125.000");
  assert.equal(formatCompactNumber(1500000), "1.5 jt");
  assert.equal(formatCompactNumber(25000), "25 rb");
});

test("formatProductionExport produces structured Indonesian production brief", () => {
  const exported = formatProductionExport(SEED_PROJECTS[0]);
  assert.match(exported, /BAYANG AI/);
  assert.match(exported, /STORYBOARD ADEGAN/);
  assert.equal(exported.includes(SEED_PROJECTS[0].brief.productName), true);
});
