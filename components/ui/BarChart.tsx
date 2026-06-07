import React, { useEffect, useRef } from "react";
import { Animated, ScrollView, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface BarData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  formatValue?: (v: number) => string;
}

function AnimatedBar({
  ratio,
  color,
  height,
  delay,
}: {
  ratio: number;
  color: string;
  height: number;
  delay: number;
}) {
  const animated = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(animated, {
      toValue: ratio,
      duration: 700,
      delay,
      useNativeDriver: false,
    }).start();
  }, [ratio]);

  return (
    <Animated.View
      style={{
        width: "100%",
        height: animated.interpolate({ inputRange: [0, 1], outputRange: [0, height] }),
        backgroundColor: color,
        borderRadius: 5,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
      }}
    />
  );
}

export function BarChart({ data, height = 120, formatValue }: BarChartProps) {
  const colors = useColors();
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={[styles.container, { height: height + 40 }]}>
        {data.map((item, i) => {
          const ratio = item.value / maxVal;
          const barColor = item.color ?? colors.primary;
          return (
            <View key={i} style={styles.barWrapper}>
              {formatValue && (
                <Text style={[styles.valueLabel, { color: colors.mutedForeground }]}>
                  {formatValue(item.value)}
                </Text>
              )}
              <View style={[styles.barTrack, { height, backgroundColor: colors.muted }]}>
                <View style={styles.barInner}>
                  <AnimatedBar ratio={ratio} color={barColor} height={height} delay={i * 60} />
                </View>
              </View>
              <Text style={[styles.xLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingHorizontal: 4,
    paddingTop: 24,
  },
  barWrapper: {
    width: 36,
    alignItems: "center",
  },
  barTrack: {
    width: 28,
    borderRadius: 5,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barInner: {
    width: "100%",
    justifyContent: "flex-end",
  },
  xLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginTop: 4,
    textAlign: "center",
  },
  valueLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
});
