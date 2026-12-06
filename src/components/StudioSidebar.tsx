import { Calculator, Clapperboard, FolderKanban, MapPin, Mic } from "lucide-react";
import { STUDIO_HERO_IMAGE } from "../data/seedProjects";

export type StudioTab = "studio" | "pustaka" | "suara" | "kalkulator" | "lokasi";

interface StudioSidebarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  projectCount: number;
}

const NAV_ITEMS: Array<{
  id: StudioTab;
  label: string;
  sublabel: string;
  icon: typeof Clapperboard;
}> = [
  {
    id: "studio",
    label: "Studio Produksi",
    sublabel: "Naskah & Storyboard",
    icon: Clapperboard,
  },
  {
    id: "pustaka",
    label: "Pustaka Proyek",
    sublabel: "Arsip & Status",
    icon: FolderKanban,
  },
  {
    id: "suara",
    label: "Suara & Live",
    sublabel: "Sulih Suara & Komentar",
    icon: Mic,
  },
  {
    id: "lokasi",
    label: "Peta Lokasi",
    sublabel: "Lokasi Syuting & Toko",
    icon: MapPin,
  },
  {
    id: "kalkulator",
    label: "Kalkulator Komisi",
    sublabel: "Proyeksi Pendapatan",
    icon: Calculator,
  },
];

export function StudioSidebar({ activeTab, onSelectTab, projectCount }: StudioSidebarProps) {
  return (
    <aside
      aria-label="Navigasi Utama Studio"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] justify-between"
    >
      <div>
        <div className="h-16 px-6 flex items-center border-b border-slate-200 dark:border-slate-800">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            BAYANG AI
          </span>
        </div>

        <nav className="p-4 space-y-1.5" aria-label="Menu Studio">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${
                  isActive
                    ? "bg-slate-900 text-white dark:bg-rose-600 dark:text-white"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-tight truncate">
                    {item.label}
                  </span>
                  <span
                    className={`block text-xs mt-0.5 truncate ${
                      isActive ? "text-slate-300 dark:text-rose-100" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {item.id === "pustaka" ? `${projectCount} proyek tersimpan` : item.sublabel}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <img
            src={STUDIO_HERO_IMAGE}
            alt="Meja produksi konten kreator afiliasi"
            referrerPolicy="no-referrer"
            className="w-full h-28 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent flex flex-col justify-end p-3">
            <p className="text-xs font-medium text-white leading-snug">
              Siap Rekam di Ponsel, Tablet, & Desktop
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
