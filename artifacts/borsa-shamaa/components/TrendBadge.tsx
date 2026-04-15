import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import colors from "@/constants/colors";
import type { TrendDirection, RecommendationType } from "@/hooks/useStockData";

interface TrendBadgeProps {
  trend: TrendDirection;
  size?: "sm" | "md";
}

export function TrendBadge({ trend, size = "sm" }: TrendBadgeProps) {
  const isUp = trend === "up";
  const isDown = trend === "down";
  const iconSize = size === "sm" ? 12 : 16;

  const badgeStyle = isUp
    ? styles.badgeUp
    : isDown
    ? styles.badgeDown
    : styles.badgeNeutral;

  const iconColor = isUp
    ? colors.light.buy
    : isDown
    ? colors.light.sell
    : colors.light.neutral;

  const iconName = isUp ? "trending-up" : isDown ? "trending-down" : "minus";

  return (
    <View style={[styles.badge, badgeStyle]}>
      <Feather name={iconName} size={iconSize} color={iconColor} />
    </View>
  );
}

interface RecBadgeProps {
  recommendation: RecommendationType;
}

export function RecBadge({ recommendation }: RecBadgeProps) {
  const isBuy = recommendation === "buy";
  const isSell = recommendation === "sell";

  const label = isBuy ? "شراء" : isSell ? "بيع" : "انتظار";
  const badgeStyle = isBuy
    ? styles.recBuy
    : isSell
    ? styles.recSell
    : styles.recHold;
  const textStyle = isBuy
    ? styles.recBuyText
    : isSell
    ? styles.recSellText
    : styles.recHoldText;

  return (
    <View style={[styles.recBadge, badgeStyle]}>
      <Text style={[styles.recText, textStyle]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeUp: { backgroundColor: colors.light.buyBg },
  badgeDown: { backgroundColor: colors.light.sellBg },
  badgeNeutral: { backgroundColor: colors.light.neutralBg },

  recBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recBuy: { backgroundColor: colors.light.buyBg, borderWidth: 1, borderColor: colors.light.buy },
  recSell: { backgroundColor: colors.light.sellBg, borderWidth: 1, borderColor: colors.light.sell },
  recHold: { backgroundColor: colors.light.neutralBg, borderWidth: 1, borderColor: colors.light.neutral },

  recText: {
    fontSize: 11,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  recBuyText: { color: colors.light.buy },
  recSellText: { color: colors.light.sell },
  recHoldText: { color: colors.light.neutral },
});
