import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useStockData, useWatchlist } from "@/hooks/useStockData";
import { StockCard } from "@/components/StockCard";

export default function WatchlistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { stocks, loading, refreshing, refresh } = useStockData();
  const { watchlist, toggle, isWatched } = useWatchlist();
  const isWeb = Platform.OS === "web";

  const watchedStocks = stocks.filter((s) => watchlist.includes(s.symbol));
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: isWeb ? 67 : insets.top + 16 }]}>
        <Text style={styles.title}>قائمة المتابعة</Text>
        {watchedStocks.length > 0 && (
          <Text style={styles.count}>{watchedStocks.length} سهم</Text>
        )}
      </View>

      {loading ? (
        <View style={styles.centered}>
          <Text style={styles.loadingText}>جاري التحميل...</Text>
        </View>
      ) : watchedStocks.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="bookmark" size={48} color={colors.light.mutedForeground} />
          <Text style={styles.emptyTitle}>قائمة المتابعة فارغة</Text>
          <Text style={styles.emptyText}>
            اضغط على أيقونة الحفظ في أي سهم لإضافته هنا
          </Text>
        </View>
      ) : (
        <FlatList
          data={watchedStocks}
          keyExtractor={(item) => item.symbol}
          renderItem={({ item }) => (
            <StockCard
              stock={item}
              isWatched={isWatched(item.symbol)}
              onPress={() => router.push(`/stock/${item.symbol}`)}
              onWatchToggle={() => toggle(item.symbol)}
            />
          )}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 80 }]}
          onRefresh={refresh}
          refreshing={refreshing}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 24,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.gold,
    textAlign: "right",
  },
  count: {
    fontSize: 14,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
});
