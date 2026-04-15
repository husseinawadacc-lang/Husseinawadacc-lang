import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Platform,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useStockData, useWatchlist } from "@/hooks/useStockData";
import { StockCard } from "@/components/StockCard";
import { MarketHeader } from "@/components/MarketHeader";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { stocks, loading, refreshing, refresh, lastUpdate, dataSource } = useStockData();
  const { toggle, isWatched } = useWatchlist();
  const [search, setSearch] = useState("");
  const [selectedSector, setSelectedSector] = useState("الكل");

  const sectors = useMemo(() => {
    const set = new Set(stocks.map((s) => s.sectorAr).filter(Boolean));
    return ["الكل", ...Array.from(set).sort()];
  }, [stocks]);

  const filtered = useMemo(() => {
    let list = stocks;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.symbol.toLowerCase().includes(q) ||
          s.nameAr.includes(q) ||
          s.nameEn.toLowerCase().includes(q)
      );
    }
    if (selectedSector !== "الكل") {
      list = list.filter((s) => s.sectorAr === selectedSector);
    }
    return list;
  }, [stocks, search, selectedSector]);

  const egx30 = 28345.72 + (stocks.length > 0 ? stocks[0].changePercent * 230 : 0);
  const egx30Change = stocks.length > 0 ? stocks[0].changePercent * 0.8 : 0;
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <MarketHeader
        egx30={egx30}
        egx30Change={egx30Change}
        lastUpdate={lastUpdate}
        stockCount={stocks.length}
        dataSource={dataSource}
      />

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={colors.light.mutedForeground} />
          <TextInput
            style={styles.searchInput}
            placeholder="بحث عن سهم..."
            placeholderTextColor={colors.light.mutedForeground}
            value={search}
            onChangeText={setSearch}
            textAlign="right"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.light.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sectorRow}
      >
        {sectors.map((sector) => (
          <TouchableOpacity
            key={sector}
            style={[
              styles.sectorChip,
              selectedSector === sector && styles.sectorChipActive,
            ]}
            onPress={() => setSelectedSector(sector)}
          >
            <Text
              style={[
                styles.sectorChipText,
                selectedSector === sector && styles.sectorChipTextActive,
              ]}
            >
              {sector}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>جاري تحميل الأسهم...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.symbol}
          renderItem={({ item }) => (
            <StockCard
              stock={item}
              isWatched={isWatched(item.symbol)}
              onPress={() => router.push(`/stock/${item.symbol}`)}
              onWatchToggle={() => toggle(item.symbol)}
            />
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: bottomPad + 80 },
          ]}
          onRefresh={refresh}
          refreshing={refreshing}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="bar-chart-2" size={40} color={colors.light.mutedForeground} />
              <Text style={styles.emptyText}>لا توجد نتائج</Text>
            </View>
          }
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
  searchRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.light.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  searchInput: {
    flex: 1,
    color: colors.light.foreground,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  sectorRow: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
    flexDirection: "row",
  },
  sectorChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.light.surface,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  sectorChipActive: {
    backgroundColor: colors.light.gold,
    borderColor: colors.light.gold,
  },
  sectorChipText: {
    fontSize: 13,
    color: colors.light.mutedForeground,
    fontFamily: "Inter_500Medium",
  },
  sectorChipTextActive: {
    color: colors.light.background,
    fontFamily: "Inter_700Bold",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    color: colors.light.mutedForeground,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    color: colors.light.mutedForeground,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
});
