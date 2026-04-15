import { useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EGX_STOCKS, type Stock } from "@/constants/stocks";

export type TrendDirection = "up" | "down" | "neutral";
export type RecommendationType = "buy" | "sell" | "hold";

export interface StockData extends Stock {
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
}

const WATCHLIST_KEY = "borsa_watchlist";
const CACHE_KEY = "borsa_stock_cache";
const CACHE_TTL = 5 * 60 * 1000;

function generateStockData(stock: Stock, seed: number): StockData {
  const rand = (min: number, max: number, offset = 0) => {
    const x = Math.sin(seed + offset) * 10000;
    const r = x - Math.floor(x);
    return min + r * (max - min);
  };

  const basePrice = rand(5, 800, stock.symbol.charCodeAt(0));
  const changePercent = rand(-8, 8, seed * 2);
  const change = (basePrice * changePercent) / 100;
  const open = basePrice - change;
  const high = basePrice + Math.abs(rand(0, basePrice * 0.05, seed * 3));
  const low = basePrice - Math.abs(rand(0, basePrice * 0.05, seed * 4));
  const volume = Math.floor(rand(100000, 10000000, seed * 5));
  const rsi = rand(20, 80, seed * 6);
  const ma7 = basePrice * rand(0.95, 1.05, seed * 7);
  const ma21 = basePrice * rand(0.9, 1.1, seed * 8);

  let trend: TrendDirection;
  let recommendation: RecommendationType;
  let strength: number;

  if (changePercent > 1.5 && rsi < 70 && basePrice > ma7) {
    trend = "up";
    recommendation = "buy";
    strength = Math.min(95, 60 + changePercent * 5);
  } else if (changePercent < -1.5 && rsi > 30 && basePrice < ma7) {
    trend = "down";
    recommendation = "sell";
    strength = Math.min(95, 60 + Math.abs(changePercent) * 5);
  } else if (changePercent > 0.3) {
    trend = "up";
    recommendation = "hold";
    strength = 40 + changePercent * 5;
  } else if (changePercent < -0.3) {
    trend = "down";
    recommendation = "hold";
    strength = 40 + Math.abs(changePercent) * 5;
  } else {
    trend = "neutral";
    recommendation = "hold";
    strength = 50;
  }

  return {
    ...stock,
    price: Math.round(basePrice * 100) / 100,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    open: Math.round(open * 100) / 100,
    high: Math.round(high * 100) / 100,
    low: Math.round(low * 100) / 100,
    volume,
    trend,
    recommendation,
    strength: Math.round(strength),
    rsi: Math.round(rsi),
    ma7: Math.round(ma7 * 100) / 100,
    ma21: Math.round(ma21 * 100) / 100,
    lastUpdated: new Date().toLocaleTimeString("ar-EG"),
  };
}

function generateAllStocks(): StockData[] {
  const seed = Math.floor(Date.now() / (30 * 1000));
  return EGX_STOCKS.map((stock, i) => generateStockData(stock, seed + i));
}

export function useStockData() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  const fetchStocks = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    try {
      const data = generateAllStocks();
      setStocks(data);
      setLastUpdate(new Date().toLocaleTimeString("ar-EG"));
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
    } catch (e) {
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data } = JSON.parse(cached);
          setStocks(data);
        }
      } catch {}
    } finally {
      setLoading(false);
      if (showRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const loadCached = async () => {
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, ts } = JSON.parse(cached);
          if (Date.now() - ts < CACHE_TTL) {
            setStocks(data);
            setLoading(false);
            return;
          }
        }
      } catch {}
      fetchStocks();
    };
    loadCached();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => fetchStocks(), 30000);
    return () => clearInterval(interval);
  }, [fetchStocks]);

  const refresh = () => fetchStocks(true);

  return { stocks, loading, refreshing, refresh, lastUpdate };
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
