import { useMemo, useState } from "react";
import { Clapperboard, Maximize2, Search, Trash2 } from "lucide-react";
import type { PlatformTarget, ProjectStatus, StudioProject } from "../types/studio";
import { filterProjects, formatRupiah } from "../utils/studioLogic";

interface ProjectLibraryViewProps {
  projects: StudioProject[];
  onLoadProject: (project: StudioProject) => void;
  onUpdateStatus: (projectId: string, status: ProjectStatus) => void;
  onDeleteProject: (projectId: string) => void;
  onOpenTeleprompter: (title: string, script: string) => void;
  onGoToStudio: () => void;
}

const PLATFORM_FILTERS: Array<PlatformTarget | "Semua"> = [
  "Semua",
  "TikTok",
  "Shopee",
  "Reels",
  "Shorts",
];

const STATUS_FILTERS: Array<ProjectStatus | "Semua"> = [
  "Semua",
  "Draf",
  "Siap Rekam",
  "Tayang",
];

export function ProjectLibraryView({
  projects,
  onLoadProject,
  onUpdateStatus,
  onDeleteProject,
  onOpenTeleprompter,
  onGoToStudio,
}: ProjectLibraryViewProps) {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<PlatformTarget | "Semua">("Semua");
  const [status, setStatus] = useState<ProjectStatus | "Semua">("Semua");

  const filtered = useMemo(
    () => filterProjects(projects, { query, platform, status }),
    [projects, query, platform, status]
  );

  const resetFilters = () => {
    setQuery("");
    setPlatform("Semua");
    setStatus("Semua");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Pustaka Proyek Konten
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Kelola naskah, perbarui status produksi, dan buka teleprompter langsung dari arsip kampanye Anda.
          </p>
        </div>

        <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Menampilkan {filtered.length} dari {projects.length} proyek
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <label htmlFor="library-search" className="sr-only">
              Cari produk atau naskah
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="library-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama produk, kategori, atau hook..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl overflow-x-auto">
            {PLATFORM_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPlatform(item)}
                className={`flex-1 px-2.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  platform === item
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="md:col-span-3">
            <label htmlFor="library-status-filter" className="sr-only">
              Filter status proyek
            </label>
            <select
              id="library-status-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus | "Semua")}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty or Populated Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Belum ada proyek yang cocok
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau buat paket produksi baru di Studio.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Reset Filter
            </button>
            <button
              type="button"
              onClick={onGoToStudio}
              className="px-4 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold whitespace-nowrap"
            >
              Buat Paket Baru
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((project) => {
            const commPerSale = Math.round(
              (project.brief.priceIdr * project.brief.commissionRatePct) / 100
            );
            return (
              <article
                key={project.id}
                className="bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-900 relative overflow-hidden">
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={project.brief.productName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 px-4 text-center">
                        <Clapperboard className="w-7 h-7 mb-1.5" />
                        <span className="text-xs font-medium">{project.brief.category}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {project.brief.platform}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.brief.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatRupiah(commPerSale)}/pcs
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                      {project.brief.productName}
                    </h2>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {project.output.angleSummary}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor={`status-${project.id}`}
                      className="text-xs text-slate-500 dark:text-slate-400"
                    >
                      Status
                    </label>
                    <select
                      id={`status-${project.id}`}
                      value={project.status}
                      onChange={(e) =>
                        onUpdateStatus(project.id, e.target.value as ProjectStatus)
                      }
                      className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-2 focus:outline-rose-600"
                    >
                      <option value="Draf">Draf</option>
                      <option value="Siap Rekam">Siap Rekam</option>
                      <option value="Tayang">Tayang</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadProject(project)}
                      className="flex-1 min-h-[40px] px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      Buka di Studio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTeleprompter(
                          project.brief.productName,
                          project.output.fullVoiceoverScript
                        )
                      }
                      aria-label={`Teleprompter untuk ${project.brief.productName}`}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project.id)}
                      aria-label={`Hapus ${project.brief.productName}`}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
