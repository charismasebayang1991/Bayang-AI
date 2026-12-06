import { Calculator, Clapperboard, FolderKanban, MapPin, Mic } from "lucide-react";
import type { StudioTab } from "./StudioSidebar";

interface MobileNavBarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
}

const MOBILE_TABS: Array<{ id: StudioTab; label: string; icon: typeof Clapperboard }> = [
  { id: "studio", label: "Studio", icon: Clapperboard },
  { id: "pustaka", label: "Pustaka", icon: FolderKanban },
  { id: "suara", label: "Suara", icon: Mic },
  { id: "lokasi", label: "Lokasi", icon: MapPin },
  { id: "kalkulator", label: "Komisi", icon: Calculator },
];

export function MobileNavBar({ activeTab, onSelectTab }: MobileNavBarProps) {
  return (
    <nav
      aria-label="Navigasi Bawah Perangkat Sentuh"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
    >
      <div className="grid grid-cols-5 h-full max-w-xl mx-auto">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-rose-600 ${
                isActive
                  ? "text-rose-600 dark:text-rose-400 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] leading-none whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
