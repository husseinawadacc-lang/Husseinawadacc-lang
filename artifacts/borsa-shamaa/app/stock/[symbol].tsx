import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import colors from "@/constants/colors";
import { useStockData, useWatchlist } from "@/hooks/useStockData";
import { TrendBadge, RecBadge } from "@/components/TrendBadge";

function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={statStyles.box}>
      <Text style={statStyles.label}>{label}</Text>
      <Text style={[statStyles.value, color ? { color } : {}]}>{value}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: {
    flex: 1,
    backgroundColor: colors.light.surface,
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.light.border,
    minWidth: "30%",
  },
  label: {
    fontSize: 11,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  value: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
    textAlign: "center",
  },
});

export default function StockDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { stocks } = useStockData();
  const { toggle, isWatched } = useWatchlist();
  const isWeb = Platform.OS === "web";

  const stock = stocks.find((s) => s.symbol === symbol);
  const watched = isWatched(symbol ?? "");

  const handleWatchToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggle(symbol ?? "");
  };

  if (!stock) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.notFoundText}>جاري التحميل...</Text>
      </View>
    );
  }

  const isUp = stock.changePercent > 0;
  const isDown = stock.changePercent < 0;
  const changeColor = isUp ? colors.light.buy : isDown ? colors.light.sell : colors.light.neutral;
  const isBuy = stock.recommendation === "buy";
  const isSell = stock.recommendation === "sell";

  const recText = isBuy
    ? "التحليل الفني يشير إلى فرصة شراء قوية. السعر فوق المتوسط المتحرك مع زخم إيجابي."
    : isSell
    ? "التحليل الفني يشير إلى ضغط بيع. السعر تحت المتوسط المتحرك مع زخم سلبي."
    : "السهم في نطاق محايد. ينصح بالانتظار وترقب كسر المستوى.";

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: isWeb ? 67 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerSymbol}>{stock.symbol}</Text>
          <Text style={styles.headerName} numberOfLines={1}>{stock.nameAr}</Text>
        </View>
        <TouchableOpacity onPress={handleWatchToggle} style={styles.watchBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather
            name="bookmark"
            size={22}
            color={watched ? colors.light.gold : colors.light.mutedForeground}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: isWeb ? 34 + 20 : insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.priceSection}>
          <View style={styles.priceRow}>
            <TrendBadge trend={stock.trend} size="md" />
            <Text style={styles.bigPrice}>{stock.price.toFixed(2)}</Text>
            <Text style={styles.currency}>ج.م</Text>
          </View>
          <View style={styles.changeRow}>
            <View style={[styles.changePill, { backgroundColor: isUp ? colors.light.buyBg : isDown ? colors.light.sellBg : colors.light.neutralBg, borderColor: changeColor }]}>
              <Feather name={isUp ? "arrow-up" : isDown ? "arrow-down" : "minus"} size={14} color={changeColor} />
              <Text style={[styles.changeText, { color: changeColor }]}>
                {isUp ? "+" : ""}{stock.change.toFixed(2)} ({isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%)
              </Text>
            </View>
            <Text style={styles.updateTime}>آخر تحديث {stock.lastUpdated}</Text>
          </View>
        </View>

        <View style={[styles.recBox, { backgroundColor: isBuy ? colors.light.buyBg : isSell ? colors.light.sellBg : colors.light.neutralBg, borderColor: isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral }]}>
          <View style={styles.recHeader}>
            <Feather
              name={isBuy ? "trending-up" : isSell ? "trending-down" : "minus"}
              size={20}
              color={isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral}
            />
            <Text style={[styles.recTitle, { color: isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral }]}>
              {isBuy ? "توصية بالشراء" : isSell ? "توصية بالبيع" : "توصية بالانتظار"}
            </Text>
            <View style={[styles.strengthBadge, { backgroundColor: isBuy ? colors.light.buy + "33" : isSell ? colors.light.sell + "33" : colors.light.neutral + "33" }]}>
              <Text style={[styles.strengthText, { color: isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral }]}>
                قوة {stock.strength}%
              </Text>
            </View>
          </View>
          <Text style={styles.recBody}>{recText}</Text>
          <View style={styles.strengthBarContainer}>
            <View style={styles.strengthBarBg}>
              <View style={[styles.strengthBarFill, {
                width: `${stock.strength}%` as any,
                backgroundColor: isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral,
              }]} />
            </View>
            <Text style={[styles.strengthPct, { color: isBuy ? colors.light.buy : isSell ? colors.light.sell : colors.light.neutral }]}>
              {stock.strength}%
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>بيانات السهم</Text>
        <View style={styles.statsGrid}>
          <StatBox label="الافتتاح" value={`${stock.open.toFixed(2)} ج.م`} />
          <StatBox label="أعلى سعر" value={`${stock.high.toFixed(2)} ج.م`} color={colors.light.buy} />
          <StatBox label="أدنى سعر" value={`${stock.low.toFixed(2)} ج.م`} color={colors.light.sell} />
        </View>
        <View style={[styles.statsGrid, { marginTop: 8 }]}>
          <StatBox label="الحجم" value={stock.volume.toLocaleString("ar-EG")} />
          <StatBox label="MA 7" value={`${stock.ma7.toFixed(2)}`} color={stock.price > stock.ma7 ? colors.light.buy : colors.light.sell} />
          <StatBox label="MA 21" value={`${stock.ma21.toFixed(2)}`} color={stock.price > stock.ma21 ? colors.light.buy : colors.light.sell} />
        </View>

        <Text style={styles.sectionTitle}>المؤشرات الفنية</Text>
        <View style={styles.indicatorsCard}>
          <View style={styles.indicatorRow}>
            <Text style={styles.indicatorLabel}>مؤشر RSI</Text>
            <View style={styles.indicatorRight}>
              <Text style={[styles.indicatorValue, { color: stock.rsi > 70 ? colors.light.sell : stock.rsi < 30 ? colors.light.buy : colors.light.foreground }]}>
                {stock.rsi}
              </Text>
              <Text style={styles.indicatorNote}>
                {stock.rsi > 70 ? "مشتري زيادة" : stock.rsi < 30 ? "مبيع زيادة" : "محايد"}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.indicatorRow}>
            <Text style={styles.indicatorLabel}>MA 7 / 21</Text>
            <View style={styles.indicatorRight}>
              <Text style={[styles.indicatorValue, { color: stock.ma7 > stock.ma21 ? colors.light.buy : colors.light.sell }]}>
                {stock.ma7 > stock.ma21 ? "صاعد" : "هابط"}
              </Text>
              <Text style={styles.indicatorNote}>تقاطع المتوسطات</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.indicatorRow}>
            <Text style={styles.indicatorLabel}>الاتجاه العام</Text>
            <View style={styles.indicatorRight}>
              <Text style={[styles.indicatorValue, { color: stock.trend === "up" ? colors.light.buy : stock.trend === "down" ? colors.light.sell : colors.light.neutral }]}>
                {stock.trend === "up" ? "صاعد" : stock.trend === "down" ? "هابط" : "محايد"}
              </Text>
              <Text style={styles.indicatorNote}>اتجاه السوق</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectorTag}>{stock.sectorAr}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  centered: { alignItems: "center", justifyContent: "center" },
  notFoundText: { color: colors.light.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 16 },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    backgroundColor: colors.light.background,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1, alignItems: "center" },
  headerSymbol: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  headerName: {
    fontSize: 12,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  watchBtn: { padding: 4 },

  scroll: { padding: 16 },

  priceSection: { marginBottom: 20 },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "flex-end",
  },
  bigPrice: {
    fontSize: 42,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  currency: {
    fontSize: 18,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    alignSelf: "flex-end",
    marginBottom: 6,
  },
  changeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  changePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeText: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  updateTime: {
    fontSize: 12,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
  },

  recBox: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    gap: 10,
  },
  recHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "flex-end",
  },
  recTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    flex: 1,
    textAlign: "right",
  },
  strengthBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  recBody: {
    fontSize: 14,
    color: colors.light.foreground,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    textAlign: "right",
  },
  strengthBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  strengthBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: "#ffffff22",
    borderRadius: 3,
    overflow: "hidden",
  },
  strengthBarFill: { height: 6, borderRadius: 3 },
  strengthPct: {
    fontSize: 13,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    width: 36,
    textAlign: "right",
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 10,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },

  indicatorsCard: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.light.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  indicatorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  indicatorLabel: {
    fontSize: 15,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
  },
  indicatorRight: { alignItems: "flex-end" },
  indicatorValue: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  indicatorNote: {
    fontSize: 11,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.light.border,
    marginHorizontal: 16,
  },

  sectorTag: {
    textAlign: "center",
    fontSize: 12,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    marginTop: 8,
    padding: 8,
    backgroundColor: colors.light.surface,
    borderRadius: 8,
    alignSelf: "center",
    paddingHorizontal: 16,
  },
});
