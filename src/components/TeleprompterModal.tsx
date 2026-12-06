import { useEffect, useRef, useState } from "react";
import { FlipHorizontal2, Pause, Play, RotateCcw, X } from "lucide-react";

interface TeleprompterModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  script: string;
}

export function TeleprompterModal({ open, onClose, title, script }: TeleprompterModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [fontSize, setFontSize] = useState<"md" | "lg" | "xl">("lg");
  const [mirrored, setMirrored] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setIsPlaying(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !isPlaying) return;
    const interval = window.setInterval(() => {
      const el = containerRef.current;
      if (!el) return;
      el.scrollTop += speed * 1.1;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) {
        setIsPlaying(false);
      }
    }, 40);
    return () => window.clearInterval(interval);
  }, [open, isPlaying, speed]);

  if (!open) return null;

  const sizeClass =
    fontSize === "md"
      ? "text-xl sm:text-2xl leading-relaxed"
      : fontSize === "lg"
        ? "text-2xl sm:text-4xl leading-relaxed"
        : "text-3xl sm:text-5xl leading-snug";

  const handleReset = () => {
    setIsPlaying(false);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mode Teleprompter Rekam"
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-slate-800 bg-slate-900">
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Mode Teleprompter</p>
          <h2 className="text-sm sm:text-base font-semibold truncate">{title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? "Jeda" : "Mulai Gulir"}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Ulang ke awal naskah"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMirrored((m) => !m)}
            aria-pressed={mirrored}
            className={`inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border text-sm transition-colors whitespace-nowrap shrink-0 ${
              mirrored
                ? "border-rose-500 bg-rose-600/20 text-rose-200"
                : "border-slate-700 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <FlipHorizontal2 className="w-4 h-4" />
            <span className="hidden sm:inline">Cermin</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Teleprompter"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-2.5 border-b border-slate-800/80 bg-slate-900/60 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-3">
          <label htmlFor="teleprompter-speed" className="text-slate-300 whitespace-nowrap">
            Kecepatan: <span className="font-mono tabular-nums text-white">{speed}x</span>
          </label>
          <input
            id="teleprompter-speed"
            type="range"
            min={1}
            max={6}
            step={1}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-28 sm:w-36 accent-rose-600"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
          {(
            [
              { id: "md", label: "Sedang" },
              { id: "lg", label: "Besar" },
              { id: "xl", label: "Jumbo" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFontSize(opt.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                fontSize === opt.id
                  ? "bg-white text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-0 right-0 h-16 border-y border-rose-500/30 bg-rose-500/5 z-10"
        />
        <div
          ref={containerRef}
          className="h-full overflow-y-auto px-6 sm:px-16 lg:px-32 py-28 sm:py-36"
        >
          <p
            style={{ transform: mirrored ? "scaleX(-1)" : undefined }}
            className={`max-w-4xl mx-auto font-display font-semibold tracking-wide text-slate-100 whitespace-pre-line ${sizeClass}`}
          >
            {script}
          </p>
          <div className="h-64" />
        </div>
      </div>
    </div>
  );
}
