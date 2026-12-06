import { useEffect, useState, type FormEvent } from "react";
import { Check, Copy, Download, Loader2, MessageSquare, Volume2 } from "lucide-react";

interface VoiceAndLiveViewProps {
  initialScript: string;
  initialProductName: string;
  onNotify: (message: string) => void;
}

const VOICE_OPTIONS = [
  { id: "Kore", label: "Kore — Jelas & Persuasif" },
  { id: "Puck", label: "Puck — Energik & Muda" },
  { id: "Zephyr", label: "Zephyr — Ramah & Hangat" },
  { id: "Charon", label: "Charon — Tegas & Berwibawa" },
  { id: "Fenrir", label: "Fenrir — Antusias Promo" },
];

const STYLE_OPTIONS = [
  "Kreator review jujur yang akrab dan meyakinkan",
  "Host live flash sale yang cepat dan penuh semangat",
  "Narator edukatif yang tenang, rapi, dan informatif",
];

const SAMPLE_COMMENTS = [
  "Kak ini aman buat kulit sensitif nggak?",
  "Listrik rumah 900 watt kuat nggak pakainya?",
  "Kok harganya lebih mahal dari toko sebelah?",
];

export function VoiceAndLiveView({
  initialScript,
  initialProductName,
  onNotify,
}: VoiceAndLiveViewProps) {
  const [script, setScript] = useState(initialScript);
  const [voiceName, setVoiceName] = useState("Kore");
  const [style, setStyle] = useState(STYLE_OPTIONS[0]);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const [productContext, setProductContext] = useState(initialProductName);
  const [buyerComment, setBuyerComment] = useState("");
  const [replyTone, setReplyTone] = useState("Ramah, jujur, dan mengarahkan ke checkout");
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replyResult, setReplyResult] = useState<{
    liveHostScript: string;
    commentReply: string;
    ctaTip: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setScript(initialScript);
  }, [initialScript]);

  useEffect(() => {
    setProductContext(initialProductName);
  }, [initialProductName]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleGenerateAudio = async (e: FormEvent) => {
    e.preventDefault();
    setAudioError(null);
    if (!script || script.trim().length < 5) {
      setAudioError("Masukkan naskah suara minimal 5 karakter.");
      return;
    }

    setIsGeneratingAudio(true);
    try {
      const res = await fetch("/api/studio/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, voiceName, style }),
      });
      const data = await res.json();
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || "Gagal menghasilkan sulih suara AI.");
      }

      const byteChars = atob(data.audioBase64);
      const byteArr = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteArr[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([byteArr], { type: "audio/wav" });
      const nextUrl = URL.createObjectURL(blob);
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      onNotify("Audio sulih suara WAV siap diputar.");
    } catch (err) {
      setAudioError(
        err instanceof Error ? err.message : "Gagal memproses suara AI."
      );
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleGenerateReply = async (e: FormEvent) => {
    e.preventDefault();
    setReplyError(null);
    if (!buyerComment || buyerComment.trim().length < 3) {
      setReplyError("Tuliskan komentar atau pertanyaan pembeli terlebih dahulu.");
      return;
    }

    setIsGeneratingReply(true);
    try {
      const res = await fetch("/api/studio/objection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: productContext,
          buyerComment,
          contextTone: replyTone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) {
        throw new Error(data.error || "Gagal menyusun jawaban live.");
      }
      setReplyResult(data.result);
    } catch (err) {
      setReplyError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyusun jawaban."
      );
    } finally {
      setIsGeneratingReply(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
    } catch {
      onNotify("Gagal menyalin teks.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Studio Suara AI & Asisten Live
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Ubah naskah iklan menjadi sulih suara WAV siap edit video, atau siapkan jawaban cepat untuk komentar pembeli saat siaran langsung.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Studio Sulih Suara AI */}
        <form
          onSubmit={handleGenerateAudio}
          noValidate
          className="lg:col-span-6 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Generator Sulih Suara (Voiceover WAV)
            </h2>
          </div>

          <div>
            <label
              htmlFor="tts-script"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Naskah Bahasa Indonesia *
            </label>
            <textarea
              id="tts-script"
              rows={5}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Tempel naskah voiceover afiliasi Anda di sini..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-2 focus:outline-rose-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tts-voice"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Karakter Suara
              </label>
              <select
                id="tts-voice"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tts-style"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Intonasi Penyampaian
              </label>
              <select
                id="tts-style"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              >
                {STYLE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {audioError && (
            <p
              role="alert"
              className="p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300"
            >
              {audioError}
            </p>
          )}

          <button
            type="submit"
            disabled={isGeneratingAudio}
            className="w-full min-h-[48px] px-5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {isGeneratingAudio ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses Audio AI...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Buat Suara AI</span>
              </>
            )}
          </button>

          {audioUrl && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Hasil Sulih Suara ({voiceName})
                </p>
                <a
                  href={audioUrl}
                  download={`bayang-ai-voice-${voiceName.toLowerCase()}.wav`}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh WAV</span>
                </a>
              </div>
              <audio controls src={audioUrl} className="w-full" />
            </div>
          )}
        </form>

        {/* Asisten Balas Komentar & Live Host */}
        <section
          aria-label="Asisten Live Streaming dan Komentar"
          className="lg:col-span-6 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Asisten Live & Balas Komentar Pembeli
            </h2>
          </div>

          <form onSubmit={handleGenerateReply} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="live-product"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Produk yang Sedang Dipromosikan
              </label>
              <input
                id="live-product"
                type="text"
                value={productContext}
                onChange={(e) => setProductContext(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
            </div>

            <div>
              <label
                htmlFor="live-comment"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Komentar / Keraguan Pembeli *
              </label>
              <textarea
                id="live-comment"
                rows={3}
                value={buyerComment}
                onChange={(e) => setBuyerComment(e.target.value)}
                placeholder="Tempel komentar dari TikTok Live, Shopee Live, atau kolom komentar..."
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SAMPLE_COMMENTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setBuyerComment(sample)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="live-tone"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Pendekatan Jawaban
              </label>
              <input
                id="live-tone"
                type="text"
                value={replyTone}
                onChange={(e) => setReplyTone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
              />
            </div>

            {replyError && (
              <p
                role="alert"
                className="p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300"
              >
                {replyError}
              </p>
            )}

            <button
              type="submit"
              disabled={isGeneratingReply}
              className="w-full min-h-[48px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap"
            >
              {isGeneratingReply ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyusun Jawaban...</span>
                </>
              ) : (
                <span>Buat Jawaban Live & Komentar</span>
              )}
            </button>
          </form>

          {replyResult && (
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    Skrip Lisan Host Live
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText("live-script", replyResult.liveHostScript)}
                    className="inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                  >
                    {copiedKey === "live-script" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === "live-script" ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>
                <p className="text-sm text-slate-900 dark:text-white leading-relaxed">
                  "{replyResult.liveHostScript}"
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Balasan Kolom Komentar
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText("comment-reply", replyResult.commentReply)}
                    className="inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                  >
                    {copiedKey === "comment-reply" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === "comment-reply" ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {replyResult.commentReply}
                </p>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Saran Aksi: {replyResult.ctaTip}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
