import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dikonfigurasi pada server.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getTtsClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dikonfigurasi pada server.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function aiClient(): GoogleGenAI {
  if (!cachedAi) cachedAi = getAiClient();
  return cachedAi;
}

function ttsClient(): GoogleGenAI {
  if (!cachedTtsAi) cachedTtsAi = getTtsClient();
  return cachedTtsAi;
}

function extractApiError(err: unknown): { status: number; message: string } {
  if (err && typeof err === "object") {
    const anyErr = err as { status?: number; message?: string };
    const status = typeof anyErr.status === "number" && anyErr.status >= 400 ? anyErr.status : 500;
    const rawMsg = anyErr.message || "Terjadi gangguan saat menghubungi layanan AI.";
    if (rawMsg.includes("API_KEY_INVALID") || rawMsg.includes("PERMISSION_DENIED") || status === 403) {
      return {
        status: 403,
        message: "Kunci API Gemini belum valid atau belum dipilih di panel Settings > Secrets.",
      };
    }
    if (rawMsg.includes("RESOURCE_EXHAUSTED") || status === 429) {
      return {
        status: 429,
        message: "Kuota permintaan AI sedang penuh. Silakan coba beberapa saat lagi.",
      };
    }
    return { status, message: rawMsg };
  }
  return { status: 500, message: "Terjadi kesalahan internal pada server studio." };
}

const app = express();
app.use(express.json({ limit: "12mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bayang-ai-studio" });
});

app.post("/api/studio/generate", async (req, res) => {
  try {
    const {
      productName,
      category,
      priceText,
      promoText,
      benefits,
      targetAudience,
      platform,
      format,
      tone,
      durationSeconds,
      imageBase64,
      imageMimeType,
    } = req.body ?? {};

    if (!productName || typeof productName !== "string" || productName.trim().length < 2) {
      res.status(400).json({ error: "Nama produk wajib diisi minimal 2 karakter." });
      return;
    }
    if (!benefits || typeof benefits !== "string" || benefits.trim().length < 5) {
      res.status(400).json({ error: "Keunggulan utama produk wajib diisi." });
      return;
    }

    const promptText = [
      `Kamu adalah Sutradara Kreatif & Strategis Afiliasi Indonesia di studio BAYANG AI.`,
      `Buatkan paket produksi konten video afiliasi yang sangat natural, persuasif, tidak kaku, dan siap rekam dalam Bahasa Indonesia.`,
      ``,
      `Detail Produk:`,
      `- Nama Produk: ${productName.trim()}`,
      `- Kategori: ${category || "Umum"}`,
      `- Harga / Promo: ${priceText || "-"} (${promoText || "Promo menarik"})`,
      `- Keunggulan Utama: ${benefits.trim()}`,
      `- Target Audiens: ${targetAudience || "Pembeli online Indonesia usia 18-38 tahun"}`,
      `- Platform Utama: ${platform || "TikTok"}`,
      `- Format Konten: ${format || "Review Jujur (UGC)"}`,
      `- Gaya Bahasa: ${tone || "Kasual & Relatable"}`,
      `- Target Durasi Video: ${durationSeconds || 45} detik`,
      imageBase64 ? `- Catatan: Gambar produk dilampirkan. Analisis detail visual produk di foto tersebut dan masukkan arahan pengambilan gambar close-up yang relevan ke dalam storyboard.` : ``,
      ``,
      `Pastikan:`,
      `1. Hook 3 detik pertama benar-benar menghentikan scroll (pattern interrupt, pertanyaan relevan, atau masalah nyata).`,
      `2. Naskah voiceover memakai bahasa lisan Indonesia yang enak diucapkan di depan kamera (bukan bahasa terjemahan kaku).`,
      `3. Storyboard dibagi menjadi 4-5 adegan kronologis dengan estimasi detik, arahan visual/kamera, teks overlay di layar, dan dialog/voiceover.`,
      `4. Sertakan caption siap tempel, hashtag relevan, serta jawaban cepat atas keberatan pembeli.`,
    ]
      .filter(Boolean)
      .join("\n");

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64 && typeof imageBase64 === "string" && imageMimeType && typeof imageMimeType === "string") {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await aiClient().models.generateContent({
      model: "gemini-4-hydrogen",
      contents: { parts },
      config: {
        systemInstruction:
          "Kamu adalah direktur produksi konten afiliasi e-commerce Indonesia terbaik. Selalu balas dalam Bahasa Indonesia yang autentik, ringkas, taktis, dan sesuai format JSON skema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            angleSummary: {
              type: Type.STRING,
              description: "Ringkasan strategi sudut pandang konten (1-2 kalimat).",
            },
            hooks: {
              type: Type.ARRAY,
              description: "3 variasi hook pembuka 3 detik pertama.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Nama pendek tipe hook, misal Hook Masalah" },
                  spokenLine: { type: Type.STRING, description: "Kalimat pembuka yang diucapkan" },
                  visualCue: { type: Type.STRING, description: "Arahan visual 3 detik pertama" },
                },
                required: ["title", "spokenLine", "visualCue"],
              },
            },
            scenes: {
              type: Type.ARRAY,
              description: "4 sampai 5 adegan storyboard berurutan.",
              items: {
                type: Type.OBJECT,
                properties: {
                  segment: { type: Type.STRING, description: "Nama bagian, misal Pembuka / Masalah / Demo / Bukti / CTA" },
                  timeRange: { type: Type.STRING, description: "Rentang detik, misal 00:00 - 00:05" },
                  cameraDirection: { type: Type.STRING, description: "Arahan framing, sudut kamera, dan aksi" },
                  onScreenText: { type: Type.STRING, description: "Teks singkat di layar video" },
                  voiceover: { type: Type.STRING, description: "Naskah suara yang dibacakan kreator" },
                },
                required: ["segment", "timeRange", "cameraDirection", "onScreenText", "voiceover"],
              },
            },
            fullVoiceoverScript: {
              type: Type.STRING,
              description: "Gabungan naskah lengkap yang siap dibaca di teleprompter dari awal sampai CTA akhir.",
            },
            caption: {
              type: Type.STRING,
              description: "Caption unggahan siap tempel dengan ajakan klik keranjang/link.",
            },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "6 sampai 8 hashtag relevan tanpa simbol ganda.",
            },
            objections: {
              type: Type.ARRAY,
              description: "3 potensi pertanyaan/keraguan pembeli beserta jawaban singkat kreator.",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
                required: ["question", "answer"],
              },
            },
          },
          required: [
            "angleSummary",
            "hooks",
            "scenes",
            "fullVoiceoverScript",
            "caption",
            "hashtags",
            "objections",
          ],
        },
      },
    });

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText);
    res.json({ result: parsed });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/studio/tts", async (req, res) => {
  try {
    const { script, voiceName, style } = req.body ?? {};
    if (!script || typeof script !== "string" || script.trim().length < 5) {
      res.status(400).json({ error: "Naskah suara wajib diisi minimal 5 karakter." });
      return;
    }

    const allowedVoices = ["Kore", "Puck", "Zephyr", "Charon", "Fenrir"];
    const selectedVoice = allowedVoices.includes(voiceName) ? voiceName : "Kore";
    const speechStyle =
      typeof style === "string" && style.trim().length > 0
        ? style.trim()
        : "Kreator afiliasi Indonesia yang natural, jelas, hangat, dan persuasif";

    const response = await ttsClient().models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: script.trim().slice(0, 2000),
              speechMetadata: {
                style: speechStyle,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: "Model suara tidak mengembalikan data audio." });
      return;
    }

    res.json({
      audioBase64: base64Audio,
      mimeType: "audio/wav",
      voiceName: selectedVoice,
    });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/studio/objection", async (req, res) => {
  try {
    const { productName, buyerComment, contextTone } = req.body ?? {};
    if (!buyerComment || typeof buyerComment !== "string" || buyerComment.trim().length < 3) {
      res.status(400).json({ error: "Komentar atau pertanyaan pembeli wajib diisi." });
      return;
    }

    const prompt = [
      `Produk: ${productName || "Produk Afiliasi"}`,
      `Komentar Pembeli: "${buyerComment.trim()}"`,
      `Gaya Balasan: ${contextTone || "Ramah, jujur, persuasif, tanpa klaim berlebihan"}`,
      `Berikan 1 skrip jawaban lisan untuk Host Live Streaming (maks 3 kalimat) dan 1 balasan teks singkat siap tempel di kolom komentar.`,
    ].join("\n");

    const response = await aiClient().models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "Kamu adalah host live shopping profesional di Indonesia. Balas komentar pembeli dengan empatik, faktual, dan mengarahkan ke checkout tanpa terdengar memaksa.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            liveHostScript: {
              type: Type.STRING,
              description: "Kalimat yang diucapkan host saat live streaming.",
            },
            commentReply: {
              type: Type.STRING,
              description: "Balasan teks singkat untuk kolom komentar.",
            },
            ctaTip: {
              type: Type.STRING,
              description: "Saran aksi lanjutan (misal sematkan komentar atau tunjukkan tekstur produk).",
            },
          },
          required: ["liveHostScript", "commentReply", "ctaTip"],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json({ result: parsed });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BAYANG AI studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
