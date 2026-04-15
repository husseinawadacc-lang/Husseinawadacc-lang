import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, I18nManager } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import colors from "@/constants/colors";
import { TrendBadge, RecBadge } from "@/components/TrendBadge";
import type { StockData } from "@/hooks/useStockData";

interface StockCardProps {
  stock: StockData;
  isWatched: boolean;
  onPress: () => void;
  onWatchToggle: () => void;
}

export function StockCard({ stock, isWatched, onPress, onWatchToggle }: StockCardProps) {
  const isUp = stock.changePercent > 0;
  const isDown = stock.changePercent < 0;
  const changeColor = isUp ? colors.light.buy : isDown ? colors.light.sell : colors.light.neutral;

  const handleWatchToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onWatchToggle();
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.left}>
        <View style={styles.symbolRow}>
          <TrendBadge trend={stock.trend} />
          <Text style={styles.symbol}>{stock.symbol}</Text>
        </View>
        <Text style={styles.nameAr} numberOfLines={1}>{stock.nameAr}</Text>
        <Text style={styles.sector}>{stock.sectorAr}</Text>
      </View>

      <View style={styles.right}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{stock.price.toFixed(2)}</Text>
          <Text style={styles.currency}>ج.م</Text>
        </View>
        <View style={[styles.changeRow, { backgroundColor: isUp ? colors.light.buyBg : isDown ? colors.light.sellBg : colors.light.neutralBg }]}>
          <Feather
            name={isUp ? "arrow-up" : isDown ? "arrow-down" : "minus"}
            size={10}
            color={changeColor}
          />
          <Text style={[styles.changeText, { color: changeColor }]}>
            {isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%
          </Text>
        </View>
        <View style={styles.bottomRow}>
          <RecBadge recommendation={stock.recommendation} />
          <TouchableOpacity onPress={handleWatchToggle} style={styles.watchBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather
              name={isWatched ? "bookmark" : "bookmark"}
              size={16}
              color={isWatched ? colors.light.gold : colors.light.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  left: {
    flex: 1,
    gap: 4,
  },
  symbolRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  symbol: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  nameAr: {
    fontSize: 13,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
    maxWidth: 180,
  },
  sector: {
    fontSize: 11,
    color: colors.light.gold,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
  },
  right: {
    alignItems: "flex-end",
    gap: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
  },
  price: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  currency: {
    fontSize: 11,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
  },
  changeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  watchBtn: {
    padding: 2,
  },
});
