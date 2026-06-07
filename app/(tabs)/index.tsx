import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AnimatedCard } from "@/components/ui/AnimatedCard";
import { BarChart } from "@/components/ui/BarChart";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  calculateSIPMaturity,
  formatCurrency,
  goalProgress,
  sipYearlyGrowth,
  totalInvested,
} from "@/utils/calculations";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sipPlans, goals } = useApp();
  const router = useRouter();

  const portfolio = useMemo(() => {
    let invested = 0;
    let maturity = 0;
    sipPlans.forEach((p) => {
      invested += totalInvested(p.monthlyAmount, p.tenureYears);
      maturity += calculateSIPMaturity(p.monthlyAmount, p.expectedReturn, p.tenureYears);
    });
    return { invested, maturity, returns: maturity - invested };
  }, [sipPlans]);

  const goalStats = useMemo(() => {
    const completed = goals.filter((g) => g.currentAmount >= g.targetAmount).length;
    const totalProgress =
      goals.length > 0
        ? goals.reduce((sum, g) => sum + goalProgress(g.currentAmount, g.targetAmount), 0) /
          goals.length
        : 0;
    return { completed, totalProgress, total: goals.length };
  }, [goals]);

  const chartData = useMemo(() => {
    if (sipPlans.length === 0) return [];
    const maxYears = Math.max(...sipPlans.map((p) => p.tenureYears));
    const showYears = Math.min(maxYears, 10);
    const step = Math.max(1, Math.floor(showYears / 6));
    const primary = sipPlans[0];
    const growth = sipYearlyGrowth(primary.monthlyAmount, primary.expectedReturn, showYears);
    return growth
      .filter((_, i) => (i + 1) % step === 0 || i === growth.length - 1)
      .map((d) => ({ label: `Y${d.year}`, value: d.value, color: colors.primary }));
  }, [sipPlans, colors]);

  const topPaddingStyle =
    Platform.OS === "web" ? { paddingTop: insets.top + 67 } : { paddingTop: insets.top + 16 };

  const quickActions = [
    { label: "SIP Planner", icon: "trending-up" as const, tab: "/sip", color: colors.primary },
    { label: "Retirement", icon: "clock" as const, tab: "/retire", color: colors.accent },
    { label: "Goals", icon: "flag" as const, tab: "/goals", color: colors.warning },
    { label: "Tax Insights", icon: "file-text" as const, tab: "/tax", color: "#8B5CF6" },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, topPaddingStyle, { paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Good day,</Text>
          <Text style={[styles.appTitle, { color: colors.foreground }]}>Your Portfolio</Text>
        </View>
        <View style={[styles.avatarBox, { backgroundColor: colors.primary }]}>
          <Feather name="bar-chart-2" size={18} color="#fff" />
        </View>
      </View>

      {/* Total Portfolio Card */}
      <AnimatedCard style={[styles.heroCard, { backgroundColor: colors.primary }]} delay={0}>
        <Text style={styles.heroLabel}>Total Maturity Value</Text>
        <Text style={styles.heroAmount}>{formatCurrency(portfolio.maturity, true)}</Text>
        <View style={styles.heroRow}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Invested</Text>
            <Text style={styles.heroStatValue}>{formatCurrency(portfolio.invested, true)}</Text>
          </View>
          <View style={[styles.heroDivider]} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Est. Returns</Text>
            <Text style={[styles.heroStatValue, { color: "#6EE7C1" }]}>
              {formatCurrency(portfolio.returns, true)}
            </Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Active SIPs</Text>
            <Text style={styles.heroStatValue}>{sipPlans.length}</Text>
          </View>
        </View>
      </AnimatedCard>

      {/* Quick Actions */}
      <AnimatedCard delay={80} noPadding style={styles.actionsCard}>
        <View style={styles.actionsGrid}>
          {quickActions.map((a, i) => (
            <TouchableOpacity
              key={i}
              style={styles.actionItem}
              onPress={() => router.push(a.tab as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIcon, { backgroundColor: a.color + "20" }]}>
                <Feather name={a.icon} size={20} color={a.color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </AnimatedCard>

      {/* Portfolio Growth Chart */}
      {chartData.length > 0 && (
        <AnimatedCard delay={160} style={styles.chartCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Growth Projection</Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            Based on your top SIP plan
          </Text>
          <View style={{ marginTop: 8 }}>
            <BarChart
              data={chartData}
              height={110}
              formatValue={(v) => formatCurrency(v, true)}
            />
          </View>
        </AnimatedCard>
      )}

      {/* No SIP state */}
      {sipPlans.length === 0 && (
        <AnimatedCard delay={160} style={styles.emptyCard}>
          <Feather name="trending-up" size={32} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Start your SIP</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Add a SIP plan to see your portfolio growth projection here
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/sip" as any)}
            activeOpacity={0.8}
          >
            <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
              Create SIP Plan
            </Text>
          </TouchableOpacity>
        </AnimatedCard>
      )}

      {/* Goals Summary */}
      {goals.length > 0 && (
        <AnimatedCard delay={240} style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Financial Goals</Text>
            <Text style={[styles.goalCount, { color: colors.mutedForeground }]}>
              {goalStats.completed}/{goalStats.total} done
            </Text>
          </View>
          <ProgressBar
            progress={goalStats.totalProgress}
            color={colors.accent}
            height={10}
            style={{ marginVertical: 12 }}
          />
          {goals.slice(0, 3).map((g, i) => {
            const p = goalProgress(g.currentAmount, g.targetAmount);
            return (
              <View key={g.id} style={[styles.goalItem, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
                <View style={styles.goalItemRow}>
                  <Text style={[styles.goalName, { color: colors.foreground }]}>{g.name}</Text>
                  <Text style={[styles.goalPct, { color: colors.mutedForeground }]}>
                    {Math.round(p * 100)}%
                  </Text>
                </View>
                <ProgressBar progress={p} height={5} style={{ marginTop: 6 }} />
              </View>
            );
          })}
          {goals.length > 3 && (
            <TouchableOpacity onPress={() => router.push("/goals" as any)} style={styles.viewMore}>
              <Text style={[styles.viewMoreText, { color: colors.primary }]}>
                View all {goals.length} goals
              </Text>
            </TouchableOpacity>
          )}
        </AnimatedCard>
      )}

      {/* Summary Stats */}
      <AnimatedCard delay={320} noPadding style={styles.statsGrid}>
        {[
          { label: "Total Invested", value: formatCurrency(portfolio.invested, true), icon: "dollar-sign", color: colors.primary },
          { label: "Est. Returns", value: formatCurrency(portfolio.returns, true), icon: "trending-up", color: colors.accent },
          { label: "Goals Tracked", value: String(goals.length), icon: "flag", color: colors.warning },
          { label: "Return Rate", value: sipPlans.length > 0 ? `${sipPlans[0].expectedReturn}%` : "—", icon: "percent", color: "#8B5CF6" },
        ].map((s, i) => (
          <View
            key={i}
            style={[
              styles.statItem,
              { borderColor: colors.border },
              i % 2 === 0 && { borderRightWidth: StyleSheet.hairlineWidth },
              i < 2 && { borderBottomWidth: StyleSheet.hairlineWidth },
            ]}
          >
            <View style={[styles.statIcon, { backgroundColor: s.color + "18" }]}>
              <Feather name={s.icon as any} size={16} color={s.color} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </AnimatedCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  appTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  avatarBox: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  heroCard: { padding: 20, borderRadius: 20 },
  heroLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)", marginBottom: 4 },
  heroAmount: { fontSize: 36, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 16 },
  heroRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroStat: { flex: 1, alignItems: "center" },
  heroStatLabel: { fontSize: 11, color: "rgba(255,255,255,0.65)", fontFamily: "Inter_400Regular", marginBottom: 2 },
  heroStatValue: { fontSize: 14, color: "#fff", fontFamily: "Inter_700Bold" },
  heroDivider: { width: StyleSheet.hairlineWidth, height: 32, backgroundColor: "rgba(255,255,255,0.25)" },
  actionsCard: { borderRadius: 16, overflow: "hidden" },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap" },
  actionItem: { width: "25%", alignItems: "center", paddingVertical: 16, gap: 6 },
  actionIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  actionLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  chartCard: { gap: 2 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  emptyCard: { alignItems: "center", gap: 8, paddingVertical: 28 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  goalCard: { gap: 0 },
  goalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalCount: { fontSize: 13, fontFamily: "Inter_500Medium" },
  goalItem: { paddingVertical: 10 },
  goalItemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalName: { fontSize: 14, fontFamily: "Inter_500Medium", flex: 1 },
  goalPct: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  viewMore: { alignItems: "center", paddingTop: 12 },
  viewMoreText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statsGrid: { borderRadius: 16, overflow: "hidden" },
  statItem: { width: "50%", padding: 16, gap: 6 },
  statIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
