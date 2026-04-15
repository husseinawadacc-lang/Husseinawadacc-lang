import { useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type TrendDirection = "up" | "down" | "neutral";
export type RecommendationType = "buy" | "sell" | "hold";

export interface StockData {
  symbol: string;
  nameAr: string;
  nameEn: string;
  sector: string;
  sectorAr: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  trend: TrendDirection;
  recommendation: RecommendationType;
  strength: number;
  rsi: number;
  ma7: number;
  ma21: number;
  lastUpdated: string;
  source?: string;
}

const WATCHLIST_KEY = "borsa_watchlist";
const CACHE_KEY = "borsa_stock_cache_v3";
const CACHE_TTL = 2 * 60 * 1000;

function getApiBase(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return "";
}

async function fetchLiveStocks(): Promise<StockData[]> {
  const base = getApiBase();
  const url = `${base}/api/stocks`;
  const response = await fetch(url, { signal: AbortSignal.timeout(18000) });
  if (!response.ok) throw new Error(`API error ${response.status}`);
  const data = await response.json();
  if (!data.stocks || data.stocks.length === 0) throw new Error("No stocks returned");

  return (data.stocks as any[]).map((s) => ({
    symbol: s.symbol,
    nameAr: s.nameAr,
    nameEn: s.nameEn,
    sector: s.sector,
    sectorAr: s.sectorAr,
    price: s.price,
    change: s.change,
    changePercent: s.changePercent,
    open: s.open,
    high: s.high,
    low: s.low,
    volume: s.volume,
    trend: s.trend as TrendDirection,
    recommendation: s.recommendation as RecommendationType,
    strength: s.strength,
    rsi: s.rsi,
    ma7: s.ma7,
    ma21: s.ma21,
    lastUpdated: new Date().toLocaleTimeString("ar-EG"),
    source: s.source ?? "api",
  }));
}

export function useStockData() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>("");
  const [dataSource, setDataSource] = useState<"live" | "cache" | "offline">("offline");
  const [error, setError] = useState<string | null>(null);

  const fetchStocks = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    setError(null);
    try {
      const data = await fetchLiveStocks();
      setStocks(data);
      setLastUpdate(new Date().toLocaleTimeString("ar-EG"));
      setDataSource("live");
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "خطأ غير معروف";
      setError(msg);
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, ts } = JSON.parse(cached);
          if (Date.now() - ts < 30 * 60 * 1000) {
            setStocks(data);
            setDataSource("cache");
            setLastUpdate(new Date(ts).toLocaleTimeString("ar-EG"));
            return;
          }
        }
      } catch {}
      setDataSource("offline");
    } finally {
      setLoading(false);
      if (showRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, ts } = JSON.parse(cached);
          if (Date.now() - ts < CACHE_TTL) {
            setStocks(data);
            setLoading(false);
            setDataSource("cache");
            setLastUpdate(new Date(ts).toLocaleTimeString("ar-EG"));
            fetchStocks();
            return;
          }
        }
      } catch {}
      fetchStocks();
    };
    init();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => fetchStocks(), 60000);
    return () => clearInterval(interval);
  }, [fetchStocks]);

  const refresh = () => fetchStocks(true);
  return { stocks, loading, refreshing, refresh, lastUpdate, dataSource, error };
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(WATCHLIST_KEY).then((v) => {
      if (v) setWatchlist(JSON.parse(v));
    });
  }, []);

  const toggle = async (symbol: string) => {
    const next = watchlist.includes(symbol)
      ? watchlist.filter((s) => s !== symbol)
      : [...watchlist, symbol];
    setWatchlist(next);
    await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
  };

  const isWatched = (symbol: string) => watchlist.includes(symbol);
  return { watchlist, toggle, isWatched };
}
