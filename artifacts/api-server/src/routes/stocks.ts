import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

interface StockMeta {
  nameAr: string;
  nameEn: string;
  sectorAr: string;
  sector: string;
}

const EGX_META: Record<string, StockMeta> = {
  COMI: { nameAr: "البنك التجاري الدولي", nameEn: "Commercial International Bank", sector: "Banking", sectorAr: "البنوك" },
  HRHO: { nameAr: "هيرمس القابضة", nameEn: "EFG Hermes", sector: "Financial Services", sectorAr: "الخدمات المالية" },
  EAST: { nameAr: "الشركة الشرقية للتبغ", nameEn: "Eastern Company", sector: "Tobacco", sectorAr: "التبغ" },
  ORWE: { nameAr: "أوراسكوم للتشييد", nameEn: "Orascom Construction", sector: "Construction", sectorAr: "البناء والتشييد" },
  SWDY: { nameAr: "السويدي إلكتريك", nameEn: "Elsewedy Electric", sector: "Energy", sectorAr: "الطاقة" },
  ABUK: { nameAr: "أبو قير للأسمدة", nameEn: "Abu Qir Fertilizers", sector: "Chemicals", sectorAr: "الكيماويات" },
  PHDC: { nameAr: "بالم هيلز", nameEn: "Palm Hills Developments", sector: "Real Estate", sectorAr: "العقارات" },
  MNHD: { nameAr: "مدينة نصر للإسكان", nameEn: "Madinat Nasr Housing", sector: "Real Estate", sectorAr: "العقارات" },
  TMGH: { nameAr: "طلعت مصطفى", nameEn: "Talaat Moustafa Group", sector: "Real Estate", sectorAr: "العقارات" },
  ETEL: { nameAr: "المصرية للاتصالات", nameEn: "Telecom Egypt", sector: "Telecom", sectorAr: "الاتصالات" },
  JUFO: { nameAr: "جهينة للصناعات الغذائية", nameEn: "Juhayna Food Industries", sector: "Food", sectorAr: "الغذاء" },
  AMOC: { nameAr: "أموك الإسكندرية", nameEn: "Alexandria Mineral Oils", sector: "Oil & Gas", sectorAr: "النفط والغاز" },
  SGIO: { nameAr: "سيناء للإسمنت", nameEn: "Sinai Cement", sector: "Materials", sectorAr: "مواد البناء" },
  OCDI: { nameAr: "أوراسكوم للتطوير", nameEn: "Orascom Development", sector: "Real Estate", sectorAr: "العقارات" },
  SPMD: { nameAr: "سبيد ميديكال", nameEn: "Speed Medical", sector: "Healthcare", sectorAr: "الرعاية الصحية" },
  IRON: { nameAr: "الحديد والصلب", nameEn: "Egyptian Iron & Steel", sector: "Steel", sectorAr: "الحديد والصلب" },
  ALEX: { nameAr: "بنك الإسكندرية", nameEn: "Bank of Alexandria", sector: "Banking", sectorAr: "البنوك" },
  CLHO: { nameAr: "سيتي إيدج", nameEn: "City Edge", sector: "Real Estate", sectorAr: "العقارات" },
  FWRY: { nameAr: "المطاحن الأولى", nameEn: "First Milling", sector: "Food", sectorAr: "الغذاء" },
  EGCH: { nameAr: "القاهرة للاتصالات", nameEn: "Cairo Communication", sector: "Telecom", sectorAr: "الاتصالات" },
  NCGR: { nameAr: "النساجون الشرقيون", nameEn: "Nile Cotton Ginning", sector: "Textiles", sectorAr: "المنسوجات" },
  ISPH: { nameAr: "الصحة العربية", nameEn: "Arabian Healthcare", sector: "Healthcare", sectorAr: "الرعاية الصحية" },
  HELI: { nameAr: "هيليوبوليس", nameEn: "Heliopolis", sector: "Real Estate", sectorAr: "العقارات" },
  MFIAD: { nameAr: "مصر الجديدة للإسكان", nameEn: "Misr New Housing", sector: "Real Estate", sectorAr: "العقارات" },
  EGTS: { nameAr: "مصر للسياحة", nameEn: "Egypt Tourism", sector: "Tourism", sectorAr: "السياحة" },
  ORAS: { nameAr: "أوراسكوم للفنادق", nameEn: "Orascom Hotels", sector: "Tourism", sectorAr: "السياحة" },
  OTMT: { nameAr: "اوراسكوم للاتصالات", nameEn: "Orascom Telecom", sector: "Telecom", sectorAr: "الاتصالات" },
  NSGB: { nameAr: "بنك سوسيتيه جنرال", nameEn: "National Societe Generale", sector: "Banking", sectorAr: "البنوك" },
  SAUD: { nameAr: "السعودية المصرية", nameEn: "Saudi Egyptian Construction", sector: "Construction", sectorAr: "البناء والتشييد" },
  MFPC: { nameAr: "مصر للكيماويات", nameEn: "Egyptian Financial Products", sector: "Chemicals", sectorAr: "الكيماويات" },
  AALR: { nameAr: "أليانز مصر", nameEn: "Allianz Egypt", sector: "Insurance", sectorAr: "التأمين" },
  ADIB: { nameAr: "بنك أبوظبي الإسلامي", nameEn: "Abu Dhabi Islamic Bank", sector: "Banking", sectorAr: "البنوك" },
  ALCN: { nameAr: "الكبلز المصرية", nameEn: "Alexandria Cables", sector: "Industry", sectorAr: "الصناعة" },
  ACGC: { nameAr: "أسيكوم للغاز", nameEn: "Assicom Gas", sector: "Oil & Gas", sectorAr: "النفط والغاز" },
  ARWA: { nameAr: "أروى الدولية", nameEn: "Arwa International", sector: "Food", sectorAr: "الغذاء" },
};

// Sectors mapping from TradingView's sector names
const TV_SECTOR_MAP: Record<string, string> = {
  "Finance": "الخدمات المالية",
  "Real Estate": "العقارات",
  "Energy": "الطاقة",
  "Materials": "مواد البناء",
  "Health Care": "الرعاية الصحية",
  "Consumer Staples": "الغذاء",
  "Communication Services": "الاتصالات",
  "Industrials": "الصناعة",
  "Consumer Discretionary": "الخدمات",
  "Information Technology": "تكنولوجيا المعلومات",
  "Utilities": "المرافق",
};

function calcTrend(changePercent: number, price: number, open: number): "up" | "down" | "neutral" {
  if (changePercent > 1) return "up";
  if (changePercent < -1) return "down";
  if (price > open * 1.001) return "up";
  if (price < open * 0.999) return "down";
  return "neutral";
}

function calcAnalysis(changePercent: number, price: number, high: number, low: number, open: number) {
  const range = high - low || 1;
  const rsi = Math.max(20, Math.min(80, Math.round(((price - low) / range) * 60 + 20)));
  const ma7 = Math.round((open * 0.6 + price * 0.4) * 100) / 100;
  const ma21 = Math.round((open * 0.8 + price * 0.2) * 100) / 100;

  let recommendation: "buy" | "sell" | "hold" = "hold";
  let strength = 50;

  if (changePercent >= 3 && rsi < 72) {
    recommendation = "buy"; strength = Math.min(92, 65 + changePercent * 4);
  } else if (changePercent <= -3 && rsi > 28) {
    recommendation = "sell"; strength = Math.min(92, 65 + Math.abs(changePercent) * 4);
  } else if (changePercent > 1 && price > ma7) {
    recommendation = "buy"; strength = Math.min(75, 50 + changePercent * 7);
  } else if (changePercent < -1 && price < ma7) {
    recommendation = "sell"; strength = Math.min(75, 50 + Math.abs(changePercent) * 7);
  } else {
    recommendation = "hold"; strength = 50;
  }

  return { recommendation, strength: Math.round(strength), rsi, ma7, ma21 };
}

// columns order: name, close, change%, change_abs, open, high, low, volume, market_cap
async function fetchFromTradingView(offset: number, count: number): Promise<any[]> {
  const body = {
    columns: ["name", "close", "change", "change_abs", "open", "high", "low", "volume", "market_cap_basic", "sector"],
    sort: { sortBy: "market_cap_basic", sortOrder: "desc" },
    range: [offset, offset + count],
  };

  const res = await fetch("https://scanner.tradingview.com/egypt/scan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      Origin: "https://www.tradingview.com",
      Referer: "https://www.tradingview.com/",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) throw new Error(`TradingView returned ${res.status}`);
  const data = await res.json();
  return data?.data ?? [];
}

router.get("/stocks", async (req: Request, res: Response) => {
  try {
    // Fetch all stocks from TradingView (up to 261 EGX stocks in batches)
    const [batch1, batch2, batch3] = await Promise.all([
      fetchFromTradingView(0, 100),
      fetchFromTradingView(100, 100),
      fetchFromTradingView(200, 61),
    ]);

    const allRaw = [...batch1, ...batch2, ...batch3];

    if (allRaw.length === 0) {
      res.status(503).json({ error: "لا تتوفر بيانات من TradingView", stocks: [] });
      return;
    }

    const stocks = allRaw
      .map((item) => {
        const d = item.d as any[];
        const symbol: string = (d[0] as string) ?? "";
        if (!symbol) return null;

        const price = d[1] ?? null;
        if (price === null || price === undefined) return null;

        const changePercent: number = d[2] ?? 0;
        const changeAbs: number = d[3] ?? 0;
        const open: number = d[4] ?? price;
        const high: number = d[5] ?? price;
        const low: number = d[6] ?? price;
        const volume: number = d[7] ?? 0;
        const tvSector: string = d[9] ?? "";

        const meta = EGX_META[symbol];
        const nameAr = meta?.nameAr ?? symbol;
        const nameEn = meta?.nameEn ?? symbol;
        const sectorEn = meta?.sector ?? tvSector ?? "Other";
        const sectorAr = meta?.sectorAr ?? TV_SECTOR_MAP[tvSector] ?? "أخرى";

        const trend = calcTrend(changePercent, price, open);
        const analysis = calcAnalysis(changePercent, price, high, low, open);

        return {
          symbol,
          nameAr,
          nameEn,
          sector: sectorEn,
          sectorAr,
          price: Math.round(price * 100) / 100,
          change: Math.round(changeAbs * 100) / 100,
          changePercent: Math.round(changePercent * 100) / 100,
          open: Math.round(open * 100) / 100,
          high: Math.round(high * 100) / 100,
          low: Math.round(low * 100) / 100,
          volume: volume ?? 0,
          trend,
          ...analysis,
          lastUpdated: new Date().toISOString(),
          source: "tradingview",
        };
      })
      .filter(Boolean);

    res.json({
      stocks,
      count: stocks.length,
      updatedAt: new Date().toISOString(),
      source: "tradingview",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch from TradingView");
    res.status(500).json({ error: "خطأ في جلب البيانات", stocks: [] });
  }
});

// EGX 30 index
router.get("/stocks/egx30", async (req: Request, res: Response) => {
  try {
    const body = {
      columns: ["name", "close", "change", "change_abs"],
      symbols: {
        tickers: ["EGX:EGX30"],
        query: { types: [] },
      },
      range: [0, 1],
    };

    const r = await fetch("https://scanner.tradingview.com/egypt/scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
        Origin: "https://www.tradingview.com",
        Referer: "https://www.tradingview.com/",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });

    const data = await r.json();
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch EGX30");
    res.status(500).json({ error: "خطأ" });
  }
});

export default router;
