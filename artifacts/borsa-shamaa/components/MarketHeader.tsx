import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";

interface MarketHeaderProps {
  egx30?: number;
  egx30Change?: number;
  lastUpdate?: string;
  stockCount?: number;
  dataSource?: "live" | "cache" | "offline";
}

export function MarketHeader({
  egx30 = 28345.72,
  egx30Change = 1.23,
  lastUpdate = "",
  stockCount = 0,
  dataSource = "offline",
}: MarketHeaderProps) {
  const insets = useSafeAreaInsets();
  const isUp = egx30Change > 0;
  const changeColor = isUp ? colors.light.buy : colors.light.sell;
  const isWeb = Platform.OS === "web";

  return (
    <View style={[styles.header, { paddingTop: isWeb ? 67 : insets.top + 12 }]}>
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Text style={styles.appName}>البورصة</Text>
          <Text style={styles.subName}>مع شيماء حريز</Text>
        </View>
        <View style={styles.updateInfo}>
          {lastUpdate ? (
            <Text style={styles.updateText}>
              {dataSource === "live" ? "مباشر" : dataSource === "cache" ? "مؤقت" : "غير متصل"} · {lastUpdate}
            </Text>
          ) : null}
          <View style={[styles.liveDot, { backgroundColor: dataSource === "live" ? colors.light.buy : dataSource === "cache" ? colors.light.gold : colors.light.mutedForeground }]} />
        </View>
      </View>

      <View style={styles.indexCard}>
        <View>
          <Text style={styles.indexLabel}>مؤشر EGX 30</Text>
          <Text style={styles.indexValue}>{egx30.toLocaleString("ar-EG", { minimumFractionDigits: 2 })}</Text>
        </View>
        <View style={styles.indexRight}>
          <View style={[styles.changePill, { backgroundColor: isUp ? colors.light.buyBg : colors.light.sellBg, borderColor: changeColor }]}>
            <Text style={[styles.changeText, { color: changeColor }]}>
              {isUp ? "+" : ""}{egx30Change.toFixed(2)}%
            </Text>
          </View>
          {stockCount > 0 && (
            <Text style={styles.stockCount}>{stockCount} سهم</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.light.background,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  titleRow: {
    gap: 0,
  },
  appName: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.gold,
    textAlign: "right",
  },
  subName: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  updateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  updateText: {
    fontSize: 11,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.light.buy,
  },
  indexCard: {
    backgroundColor: colors.light.surface,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  indexLabel: {
    fontSize: 12,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
    textAlign: "right",
  },
  indexValue: {
    fontSize: 22,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
    textAlign: "right",
  },
  indexRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  changePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeText: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  stockCount: {
    fontSize: 12,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
  },
});
