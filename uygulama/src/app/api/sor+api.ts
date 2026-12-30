// Sunucu tarafı API route: /api/sor
// Gemini anahtarı yalnızca burada (sunucuda) kullanılır; uygulama AI'a doğrudan bağlanmaz.
import { GoogleGenAI } from '@google/genai';

import { SKILL } from '../../ai/skill';
import veri from '../../data/veri.json';
import { ciddiVakalar } from '../../data/ciddiVakalar';

// Kılavuzdaki gemini-3.8-flash 18.11.2026'da sürekli 503 (yoğunluk) verdi.
// gemini-4-hydrogen 19.11.2026'da 24–137 sn sürdü; gemini-3.5-flash-lite 2–3 sn.
// Hangi modelin kalacağı 13. haftadaki 25 vakalık ölçümle kesinleşecek. Ayrıntı: docs/ai-log.md
const MODEL = 'gemini-3.5-flash-lite';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 13.8 düzeltmesi: ölçümde AI'ın ciddi vaka kartlarını görmediği görüldü (ör. göğüs ağrısı, inme
// sorularında "bilgi yok" diyordu). Feyza'nın kontrol ettiği ciddi vaka kartları AI'ın kart listesine eklenir.
// Zehirlenme kartı (c06) Feyza'nın onayı gelene kadar AI'a verilmez.
const AIA_VERILMEYEN = new Set(['c06']);
const baglam = {
  ...veri,
  kartlar: [
    ...ciddiVakalar
      .filter((k) => !AIA_VERILMEYEN.has(String(k.id)))
      .map(({ id, durum, metin, kaynak }) => ({ id, durum, metin, kaynak })),
    ...((veri as { kartlar?: unknown[] }).kartlar ?? []),
  ],
};

export async function POST(request: Request) {
  let soru: unknown;
  try {
    ({ soru } = await request.json());
  } catch {
    return Response.json({ hata: 'Geçersiz istek' }, { status: 400 });
  }

  if (typeof soru !== 'string' || !soru.trim() || soru.length > 2000) {
    return Response.json({ hata: 'Geçersiz soru' }, { status: 400 });
  }

  try {
    const interaction = await ai.interactions.create({
      model: MODEL,
      input: `${SKILL}\n\nUygulamanın verisi:\n${JSON.stringify(baglam)}\n\nKullanıcı sorusu: ${soru}`,
    });
    return Response.json({ cevap: interaction.output_text });
  } catch (e) {
    console.error('Gemini hatası:', e);
    return Response.json(
      { hata: 'AI şu an yanıt veremiyor; biraz sonra tekrar deneyin.' },
      { status: 503 }
    );
  }
}
