import React, { useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useStockData } from "@/hooks/useStockData";
import type { StockData } from "@/hooks/useStockData";

function RecommendationItem({ stock, onPress }: { stock: StockData; onPress: () => void }) {
  const isBuy = stock.recommendation === "buy";
  const isSell = stock.recommendation === "sell";
  const mainColor = isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral;
  const bgColor = isBuy ? colors.light.buyBg : isSell ? colors.light.sellBg : colors.light.neutralBg;
  const label = isBuy ? "شراء" : isSell ? "بيع" : "انتظار";
  const icon = isBuy ? "trending-up" : isSell ? "trending-down" : "minus";

  return (
    <TouchableOpacity style={styles.recCard} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.recLeft, { backgroundColor: bgColor, borderColor: mainColor }]}>
        <Feather name={icon} size={22} color={mainColor} />
        <Text style={[styles.recLabel, { color: mainColor }]}>{label}</Text>
      </View>
      <View style={styles.recBody}>
        <View style={styles.recNameRow}>
          <Text style={styles.recSymbol}>{stock.symbol}</Text>
          <Text style={styles.recName} numberOfLines={1}>{stock.nameAr}</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>السعر</Text>
            <Text style={styles.statValue}>{stock.price.toFixed(2)} ج.م</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>RSI</Text>
            <Text style={[styles.statValue, { color: stock.rsi > 70 ? colors.light.sell : stock.rsi < 30 ? colors.light.buy : colors.light.foreground }]}>
              {stock.rsi}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>قوة التوصية</Text>
            <Text style={[styles.statValue, { color: mainColor }]}>{stock.strength}%</Text>
          </View>
        </View>
        <View style={styles.strengthBar}>
          <View style={[styles.strengthFill, { width: `${stock.strength}%` as any, backgroundColor: mainColor }]} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function RecommendationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { stocks, loading, refreshing, refresh } = useStockData();
  const isWeb = Platform.OS === "web";

  const [activeTab, setActiveTab] = React.useState<"buy" | "sell" | "hold">("buy");

  const filtered = useMemo(() => {
    return stocks
      .filter((s) => s.recommendation === activeTab)
      .sort((a, b) => b.strength - a.strength);
  }, [stocks, activeTab]);

  const buyCount = stocks.filter((s) => s.recommendation === "buy").length;
  const sellCount = stocks.filter((s) => s.recommendation === "sell").length;
  const holdCount = stocks.filter((s) => s.recommendation === "hold").length;

  const bottomPad = isWeb ? 34 : insets.bottom;

  const tabs: { key: "buy" | "sell" | "hold"; label: string; count: number; color: string }[] = [
    { key: "buy", label: "شراء", count: buyCount, color: colors.light.buy },
    { key: "sell", label: "بيع", count: sellCount, color: colors.light.sell },
    { key: "hold", label: "انتظار", count: holdCount, color: colors.light.neutral },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: isWeb ? 67 : insets.top + 16 }]}>
        <Text style={styles.title}>التوصيات</Text>
        <Text style={styles.subtitle}>تحليل فني مباشر</Text>
      </View>

      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && { borderBottomColor: tab.color, borderBottomWidth: 2 }]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabLabel, { color: activeTab === tab.key ? tab.color : colors.light.mutedForeground }]}>
              {tab.label}
            </Text>
            <View style={[styles.tabBadge, { backgroundColor: tab.color + "22" }]}>
              <Text style={[styles.tabCount, { color: tab.color }]}>{tab.count}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.centered}>
          <Text style={styles.loadingText}>جاري التحليل...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.symbol}
          renderItem={({ item }) => (
            <RecommendationItem
              stock={item}
              onPress={() => router.push(`/stock/${item.symbol}`)}
            />
          )}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 80 }]}
          onRefresh={refresh}
          refreshing={refreshing}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="activity" size={40} color={colors.light.mutedForeground} />
              <Text style={styles.emptyText}>لا توجد توصيات حالياً</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  title: {
    fontSize: 24,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.gold,
    textAlign: "right",
  },
  subtitle: {
    fontSize: 13,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
    marginTop: 2,
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    backgroundColor: colors.light.background,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabLabel: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  tabBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tabCount: {
    fontSize: 12,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  loadingText: { color: colors.light.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 15 },
  emptyContainer: { alignItems: "center", justifyContent: "center", paddingTop: 60, gap: 12 },
  emptyText: { color: colors.light.mutedForeground, fontSize: 16, fontFamily: "Inter_400Regular" },

  recCard: {
    flexDirection: "row",
    backgroundColor: colors.light.card,
    borderRadius: 14,
    marginBottom: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  recLeft: {
    width: 70,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRightWidth: 1,
    borderColor: "transparent",
    borderRightColor: colors.light.border,
  },
  recLabel: {
    fontSize: 13,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  recBody: { flex: 1, padding: 12, gap: 8 },
  recNameRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 },
  recSymbol: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.gold,
  },
  recName: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.foreground,
    flex: 1,
    textAlign: "right",
  },
  statsRow: { flexDirection: "row", justifyContent: "space-between" },
  stat: { alignItems: "center", gap: 2 },
  statLabel: { fontSize: 10, color: colors.light.mutedForeground, fontFamily: "Inter_400Regular" },
  statValue: { fontSize: 14, fontWeight: "600" as const, fontFamily: "Inter_600SemiBold", color: colors.light.foreground },
  strengthBar: {
    height: 4,
    backgroundColor: colors.light.surface,
    borderRadius: 2,
    overflow: "hidden",
  },
  strengthFill: { height: 4, borderRadius: 2 },
});
