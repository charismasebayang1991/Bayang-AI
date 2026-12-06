import { useEffect, useState } from "react";
import { Moon, Plus, Sun } from "lucide-react";
import { SEED_PROJECTS } from "./data/seedProjects";
import type { ProjectStatus, StudioProject } from "./types/studio";
import { StudioSidebar, type StudioTab } from "./components/StudioSidebar";
import { MobileNavBar } from "./components/MobileNavBar";
import { ProductionStudioView } from "./components/ProductionStudioView";
import { ProjectLibraryView } from "./components/ProjectLibraryView";
import { VoiceAndLiveView } from "./components/VoiceAndLiveView";
import { CommissionCalculatorView } from "./components/CommissionCalculatorView";
import { StudioMapView } from "./components/StudioMapView";
import { TeleprompterModal } from "./components/TeleprompterModal";

const STORAGE_PROJECTS_KEY = "bayang_ai_projects_v1";
const STORAGE_THEME_KEY = "bayang_ai_theme_v1";

const TAB_TITLES: Record<StudioTab, string> = {
  studio: "Studio Produksi",
  pustaka: "Pustaka Proyek",
  suara: "Suara & Live",
  lokasi: "Peta Lokasi",
  kalkulator: "Kalkulator Komisi",
};

function loadInitialProjects(): StudioProject[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as StudioProject[];
      }
    }
  } catch {
    // Fallback to seed projects if storage is unavailable
  }
  return SEED_PROJECTS;
}

function loadInitialTheme(): "light" | "dark" {
  try {
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage read error
  }
  return "light";
}

export default function App() {
  const [projects, setProjects] = useState<StudioProject[]>(loadInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => loadInitialProjects()[0]?.id ?? SEED_PROJECTS[0].id
  );
  const [activeTab, setActiveTab] = useState<StudioTab>("studio");
  const [theme, setTheme] = useState<"light" | "dark">(loadInitialTheme);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [studioResetSignal, setStudioResetSignal] = useState(0);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [selectedShootingLocation, setSelectedShootingLocation] = useState<string | null>(
    null
  );

  const [voiceDraftScript, setVoiceDraftScript] = useState<string>(
    () =>
      loadInitialProjects()[0]?.output.fullVoiceoverScript ??
      SEED_PROJECTS[0].output.fullVoiceoverScript
  );
  const [voiceProductName, setVoiceProductName] = useState<string>(
    () =>
      loadInitialProjects()[0]?.brief.productName ?? SEED_PROJECTS[0].brief.productName
  );

  const [teleprompter, setTeleprompter] = useState<{
    open: boolean;
    title: string;
    script: string;
  }>({ open: false, title: "", script: "" });

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handleQuotaExceeded);
    return () => window.removeEventListener("gmp-quota-exceeded", handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage error
    }
  }, [projects]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") {
      setActiveTab("studio");
    }
  }, []);

  const notify = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? SEED_PROJECTS[0];

  const handleProjectSaved = (project: StudioProject) => {
    setProjects((prev) => [project, ...prev]);
    setActiveProjectId(project.id);
    setVoiceDraftScript(project.output.fullVoiceoverScript);
    setVoiceProductName(project.brief.productName);
  };

  const handleLoadProject = (project: StudioProject) => {
    setActiveProjectId(project.id);
    setVoiceDraftScript(project.output.fullVoiceoverScript);
    setVoiceProductName(project.brief.productName);
    setActiveTab("studio");
    notify(`Proyek "${project.brief.productName}" dimuat ke Studio.`);
  };

  const handleUpdateStatus = (projectId: string, status: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, status, updatedAt: new Date().toISOString() } : p
      )
    );
    notify(`Status proyek diperbarui menjadi ${status}.`);
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId);
      if (activeProjectId === projectId && next.length > 0) {
        setActiveProjectId(next[0].id);
      }
      return next;
    });
    notify("Proyek dihapus dari Pustaka.");
  };

  const handleNewProjectShortcut = () => {
    setActiveTab("studio");
    setStudioResetSignal((c) => c + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    notify("Formulir brief siap untuk produk baru.");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#0B0F17] text-[#0F172A] dark:text-[#F1F5F9]">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}

      <div className="flex-1 flex min-w-0">
        <StudioSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          projectCount={projects.length}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Sticky Top Header (48px mobile, 64px desktop) */}
          <header className="sticky top-0 z-30 h-12 lg:h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="lg:hidden font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                BAYANG AI
              </span>
              <span className="hidden lg:inline text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                BAYANG AI <span aria-hidden="true">/</span>{" "}
                <span className="text-slate-900 dark:text-white font-semibold">
                  {TAB_TITLES[activeTab]}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
                aria-label={theme === "light" ? "Aktifkan mode gelap" : "Aktifkan mode terang"}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleNewProjectShortcut}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-slate-900 dark:bg-rose-600 text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Produksi Baru</span>
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-12 max-w-7xl w-full mx-auto">
            {activeTab === "studio" && selectedShootingLocation && (
              <div className="mb-5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26] flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-700 dark:text-slate-300 truncate">
                  Referensi lokasi syuting sesi ini:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {selectedShootingLocation}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedShootingLocation(null)}
                  className="text-rose-600 dark:text-rose-400 font-medium whitespace-nowrap shrink-0"
                >
                  Hapus
                </button>
              </div>
            )}

            {activeTab === "studio" && (
              <ProductionStudioView
                key={activeProject.id}
                activeProject={activeProject}
                resetSignal={studioResetSignal}
                onProjectSaved={handleProjectSaved}
                onOpenTeleprompter={(title, script) =>
                  setTeleprompter({ open: true, title, script })
                }
                onSendToVoiceStudio={(script, productName) => {
                  setVoiceDraftScript(script);
                  setVoiceProductName(productName);
                  setActiveTab("suara");
                }}
                onNotify={notify}
              />
            )}

            {activeTab === "pustaka" && (
              <ProjectLibraryView
                projects={projects}
                onLoadProject={handleLoadProject}
                onUpdateStatus={handleUpdateStatus}
                onDeleteProject={handleDeleteProject}
                onOpenTeleprompter={(title, script) =>
                  setTeleprompter({ open: true, title, script })
                }
                onGoToStudio={() => setActiveTab("studio")}
              />
            )}

            {activeTab === "suara" && (
              <VoiceAndLiveView
                initialScript={voiceDraftScript}
                initialProductName={voiceProductName}
                onNotify={notify}
              />
            )}

            {activeTab === "lokasi" && (
              <StudioMapView
                activeProductName={activeProject.brief.productName}
                onAttachLocationToStudio={(locSummary) => {
                  setSelectedShootingLocation(locSummary);
                  setActiveTab("studio");
                  notify("Lokasi syuting ditambahkan ke sesi Studio Produksi.");
                }}
                onNotify={notify}
              />
            )}

            {activeTab === "kalkulator" && (
              <CommissionCalculatorView
                initialPriceIdr={activeProject.brief.priceIdr}
                initialCommissionPct={activeProject.brief.commissionRatePct}
              />
            )}
          </main>
        </div>
      </div>

      <MobileNavBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <TeleprompterModal
        open={teleprompter.open}
        onClose={() => setTeleprompter({ open: false, title: "", script: "" })}
        title={teleprompter.title}
        script={teleprompter.script}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs sm:text-sm font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
