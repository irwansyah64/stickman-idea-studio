import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
const PORT = process.env.PORT || 8787;

const genres = ["Horror", "Comedy", "Mystery", "Action", "Survival", "Fantasy", "Thriller", "Adventure", "Sci-Fi", "Drama"];
const languageRule = "Tulis dalam bahasa Indonesia yang natural dan menarik untuk penonton Indonesia. Gunakan konteks, tempat, kebiasaan, makanan, dan detail visual yang relevan di Indonesia bila cocok.";
const systemRule = `Kamu adalah creative director dan penulis cerita animasi stickman profesional untuk NGONTEN AI. ${languageRule} Buat ide orisinal, hook kuat, konflik jelas, eskalasi, twist/payoff, dan akhir berkesan. Hindari klise dan jangan menyalin karya berhak cipta.`;

async function askAI(prompt, provider = "auto") {
  const selected = provider === "auto" ? (process.env.AI_PROVIDER || "auto") : provider;
  const errors = [];
  const tryOpenAI = async () => {
    if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY belum diatur.");
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.85,
      messages: [{ role: "system", content: systemRule }, { role: "user", content: prompt }]
    });
    return { text: result.choices?.[0]?.message?.content || "", provider: "OpenAI" };
  };
  const tryGemini = async () => {
    if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY belum diatur.");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", systemInstruction: systemRule });
    const result = await model.generateContent(prompt);
    return { text: result.response.text(), provider: "Gemini" };
  };
  const attempts = selected === "openai" ? [tryOpenAI] : selected === "gemini" ? [tryGemini] : [tryGemini, tryOpenAI];
  for (const attempt of attempts) {
    try { return await attempt(); } catch (e) { errors.push(e.message); }
  }
  throw new Error(errors.join(" | ") || "Tidak dapat menghubungi penyedia AI.");
}

app.get("/api/health", (_req, res) => res.json({
  ok: true,
  configured: { gemini: Boolean(process.env.GEMINI_API_KEY), openai: Boolean(process.env.OPENAI_API_KEY) },
  provider: process.env.AI_PROVIDER || "auto"
}));

app.post("/api/generate-ideas", async (req, res) => {
  try {
    const { genre = "Adventure", provider = "auto", tone = "cinematic", audience = "umum" } = req.body || {};
    if (!genres.includes(genre)) return res.status(400).json({ error: "Genre tidak valid." });
    const prompt = `Buat tepat 10 ide cerita animasi stickman genre ${genre}. Tone: ${tone}. Target penonton: ${audience}. Setiap ide harus punya judul singkat, logline 1-2 kalimat, hook pembuka, konflik utama, twist/reveal, dan estimasi durasi 30-90 detik. Output WAJIB JSON valid berupa array objek dengan key: title, logline, hook, conflict, twist, duration. Jangan gunakan markdown.`;
    const result = await askAI(prompt, provider);
    let raw = result.text.replace(/```json|```/g, "").trim();
    const ideas = JSON.parse(raw.slice(raw.indexOf("["), raw.lastIndexOf("]") + 1));
    res.json({ ideas, provider: result.provider });
  } catch (e) { res.status(500).json({ error: e.message || "Gagal membuat ide." }); }
});

app.post("/api/generate-story", async (req, res) => {
  try {
    const { idea, provider = "auto", duration = "60-90 detik", style = "3D cinematic stickman" } = req.body || {};
    if (!idea?.title) return res.status(400).json({ error: "Pilih ide cerita terlebih dahulu." });
    const prompt = `Kembangkan ide ini menjadi paket produksi animasi stickman. Ide: ${JSON.stringify(idea)}. Durasi ${duration}. Gaya visual ${style}. Buat struktur: judul, premis, karakter, lalu 6-10 adegan. Untuk SETIAP adegan berikan: durasi, visual dan lingkungan, aksi/gerakan karakter, ekspresi/akting, framing kamera dan pergerakan kamera, pencahayaan/warna, narasi VO orang ketiga, dialog karakter (jika ada), SFX, musik, transisi. Pisahkan narasi VO dari dialog. Akhiri dengan catatan konsistensi desain karakter dan prompt master visual. Output Markdown terstruktur, bahasa Indonesia.`;
    const result = await askAI(prompt, provider);
    res.json({ story: result.text, provider: result.provider });
  } catch (e) { res.status(500).json({ error: e.message || "Gagal mengembangkan cerita." }); }
});

app.post("/api/storyboard", async (req, res) => {
  try {
    const { story, provider = "auto" } = req.body || {};
    if (!story) return res.status(400).json({ error: "Naskah belum tersedia." });
    const result = await askAI(`Ubah naskah berikut menjadi storyboard produksi shot-by-shot. Pertahankan urutan cerita. Untuk setiap shot tulis: nomor shot, durasi, komposisi, prompt gambar detail (karakter stickman konsisten, pose, lokasi, properti, warna, cahaya), aksi, kamera, dan catatan continuity. Format tabel Markdown. Naskah:\n${story}`, provider);
    res.json({ storyboard: result.text, provider: result.provider });
  } catch (e) { res.status(500).json({ error: e.message || "Gagal membuat storyboard." }); }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, "../dist");
app.use(express.static(dist));
app.get("*", (req, res, next) => req.path.startsWith("/api") ? next() : res.sendFile(path.join(dist, "index.html")));
app.listen(PORT, () => console.log(`NGONTEN AI server ready on http://localhost:${PORT}`));