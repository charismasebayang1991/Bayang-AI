import { useMemo, useState } from "react";
import {
  calculateAffiliateProjection,
  formatCompactNumber,
  formatRupiah,
} from "../utils/studioLogic";

interface CommissionCalculatorViewProps {
  initialPriceIdr?: number;
  initialCommissionPct?: number;
}

export function CommissionCalculatorView({
  initialPriceIdr = 129000,
  initialCommissionPct = 12,
}: CommissionCalculatorViewProps) {
  const [priceIdr, setPriceIdr] = useState(initialPriceIdr);
  const [commissionRatePct, setCommissionRatePct] = useState(initialCommissionPct);
  const [estimatedViews, setEstimatedViews] = useState(15000);
  const [ctrPct, setCtrPct] = useState(4.5);
  const [conversionRatePct, setConversionRatePct] = useState(3.2);
  const [videosPerMonth, setVideosPerMonth] = useState(20);

  const projection = useMemo(
    () =>
      calculateAffiliateProjection({
        priceIdr,
        commissionRatePct,
        estimatedViews,
        ctrPct,
        conversionRatePct,
        videosPerMonth,
      }),
    [priceIdr, commissionRatePct, estimatedViews, ctrPct, conversionRatePct, videosPerMonth]
  );

  const scenarios = useMemo(() => {
    return [
      { label: "Konservatif", views: Math.round(estimatedViews * 0.5), cvr: Math.max(1, conversionRatePct * 0.7) },
      { label: "Target Utama", views: estimatedViews, cvr: conversionRatePct },
      { label: "Video FYP", views: estimatedViews * 4, cvr: Math.min(15, conversionRatePct * 1.25) },
    ].map((s) => ({
      ...s,
      data: calculateAffiliateProjection({
        priceIdr,
        commissionRatePct,
        estimatedViews: s.views,
        ctrPct,
        conversionRatePct: s.cvr,
        videosPerMonth,
      }),
    }));
  }, [priceIdr, commissionRatePct, estimatedViews, ctrPct, conversionRatePct, videosPerMonth]);

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Kalkulator Proyeksi Komisi Afiliasi
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Simulasikan potensi pendapatan Rupiah per video dan per bulan berdasarkan harga produk, persentase komisi, dan rasio konversi keranjang.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Parameter Simulasi Komisi"
          className="lg:col-span-5 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Parameter Produk & Trafik
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-price" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Harga Produk (Rp)
              </label>
              <input
                id="calc-price"
                type="number"
                min={0}
                step={1000}
                value={priceIdr}
                onChange={(e) => setPriceIdr(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-sm tabular-nums focus:outline-2 focus:outline-rose-600"
              />
            </div>

            <div>
              <label htmlFor="calc-comm" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Komisi Afiliasi (%)
              </label>
              <input
                id="calc-comm"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={commissionRatePct}
                onChange={(e) => setCommissionRatePct(Math.max(0, Math.min(100, Number(e.target.value))))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-sm tabular-nums focus:outline-2 focus:outline-rose-600"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="calc-views" className="font-medium text-slate-700 dark:text-slate-300">
                Rata-rata Penonton / Video
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {estimatedViews.toLocaleString("id-ID")} views
              </span>
            </div>
            <input
              id="calc-views"
              type="range"
              min={1000}
              max={200000}
              step={1000}
              value={estimatedViews}
              onChange={(e) => setEstimatedViews(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="calc-ctr" className="font-medium text-slate-700 dark:text-slate-300">
                  Klik Keranjang (CTR)
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">{ctrPct}%</span>
              </div>
              <input
                id="calc-ctr"
                type="range"
                min={0.5}
                max={20}
                step={0.5}
                value={ctrPct}
                onChange={(e) => setCtrPct(Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="calc-cvr" className="font-medium text-slate-700 dark:text-slate-300">
                  Konversi Beli (CVR)
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">{conversionRatePct}%</span>
              </div>
              <input
                id="calc-cvr"
                type="range"
                min={0.5}
                max={15}
                step={0.2}
                value={conversionRatePct}
                onChange={(e) => setConversionRatePct(Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="calc-videos" className="font-medium text-slate-700 dark:text-slate-300">
                Target Unggahan per Bulan
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {videosPerMonth} video
              </span>
            </div>
            <input
              id="calc-videos"
              type="range"
              min={1}
              max={60}
              step={1}
              value={videosPerMonth}
              onChange={(e) => setVideosPerMonth(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </div>
        </section>

        <section
          aria-label="Hasil Proyeksi Komisi"
          className="lg:col-span-7 space-y-6"
        >
          <div className="bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Estimasi Komisi Bulanan ({videosPerMonth} video)
            </p>
            <p className="mt-2 font-mono text-3xl sm:text-4xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatRupiah(projection.monthlyCommissionIdr)}
            </p>
            <p className="mt-1.5 text-sm text-emerald-700 dark:text-emerald-400 font-medium tabular-nums">
              {projection.monthlyOrders.toLocaleString("id-ID")} estimasi penjualan / bulan ·{" "}
              {formatRupiah(projection.commissionPerSale)} komisi per produk
            </p>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Klik / Video</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatCompactNumber(projection.estimatedClicks)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Order / Video</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                  {projection.estimatedOrdersPerVideo}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Hasil / Video</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatRupiah(projection.estimatedRevenuePerVideo)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">RPM Efektif</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatRupiah(projection.effectiveRpmIdr)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Matriks Perbandingan Skenario Performa
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Skenario</th>
                    <th className="py-3 px-4 font-medium text-right">Views / Video</th>
                    <th className="py-3 px-4 font-medium text-right">Order / Bln</th>
                    <th className="py-3 px-4 font-medium text-right">Komisi / Bln</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {scenarios.map((row) => (
                    <tr key={row.label} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                        {row.label}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {formatCompactNumber(row.views)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {row.data.monthlyOrders.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {formatRupiah(row.data.monthlyCommissionIdr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
