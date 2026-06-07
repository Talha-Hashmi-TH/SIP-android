import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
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
import { NumberInput } from "@/components/ui/NumberInput";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  calculateRetirementCorpus,
  formatCurrency,
  monthlySIPForCorpus,
} from "@/utils/calculations";

export default function RetireScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { retirementPlan, updateRetirementPlan } = useApp();

  const [plan, setPlan] = useState(retirementPlan);
  const [saved, setSaved] = useState(false);

  const yearsToRetire = Math.max(1, plan.retirementAge - plan.currentAge);

  const results = useMemo(() => {
    const corpus = calculateRetirementCorpus(
      plan.monthlyExpenses,
      yearsToRetire,
      plan.inflationRate,
      plan.postRetirementReturn,
      25
    );
    const futureMonthlyCost =
      plan.monthlyExpenses * Math.pow(1 + plan.inflationRate / 100, yearsToRetire);
    const monthlySIP = monthlySIPForCorpus(corpus, plan.expectedReturn, yearsToRetire);
    const currentSavingsGrown =
      plan.currentSavings * Math.pow(1 + plan.expectedReturn / 100, yearsToRetire);
    const corpusNeededAfterSavings = Math.max(0, corpus - currentSavingsGrown);
    const sipAfterSavings = monthlySIPForCorpus(
      corpusNeededAfterSavings,
      plan.expectedReturn,
      yearsToRetire
    );
    return { corpus, futureMonthlyCost, monthlySIP, currentSavingsGrown, sipAfterSavings };
  }, [plan, yearsToRetire]);

  const update = (key: keyof typeof plan) => (val: number) =>
    setPlan((p) => ({ ...p, [key]: val }));

  const handleSave = () => {
    updateRetirementPlan(plan);
    setSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setSaved(false), 2000);
  };

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top + 16;

  const milestones = [
    { label: "Start", age: plan.currentAge, color: colors.primary },
    { label: "Mid", age: Math.round((plan.currentAge + plan.retirementAge) / 2), color: colors.warning },
    { label: "Retire", age: plan.retirementAge, color: colors.accent },
    { label: "85", age: 85, color: colors.mutedForeground },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Retirement Planner</Text>
      <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
        Plan your financial freedom
      </Text>

      {/* Corpus Result */}
      <AnimatedCard delay={0} style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.heroLabel}>Corpus Required at {plan.retirementAge}</Text>
        <Text style={styles.heroAmount}>{formatCurrency(results.corpus, true)}</Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Monthly SIP Needed</Text>
            <Text style={styles.heroStatVal}>{formatCurrency(results.sipAfterSavings, true)}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Years to Retire</Text>
            <Text style={styles.heroStatVal}>{yearsToRetire} yrs</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Monthly at Retire</Text>
            <Text style={styles.heroStatVal}>{formatCurrency(results.futureMonthlyCost, true)}</Text>
          </View>
        </View>
      </AnimatedCard>

      {/* Timeline */}
      <AnimatedCard delay={80} style={styles.timelineCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Life Timeline</Text>
        <View style={styles.timeline}>
          {milestones.map((m, i) => (
            <View key={i} style={styles.milestone}>
              <View style={[styles.milestoneCircle, { backgroundColor: m.color + "25" }]}>
                <Text style={[styles.milestoneAge, { color: m.color }]}>{m.age}</Text>
              </View>
              <Text style={[styles.milestoneLabel, { color: colors.mutedForeground }]}>{m.label}</Text>
            </View>
          ))}
        </View>
        <ProgressBar
          progress={yearsToRetire > 0 ? Math.min(1, (plan.currentAge - 20) / (plan.retirementAge - 20)) : 0}
          color={colors.accent}
          height={8}
          style={{ marginTop: 8 }}
        />
      </AnimatedCard>

      {/* Input Section */}
      <AnimatedCard delay={160} style={styles.inputCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Profile</Text>
        <View style={styles.inputGrid}>
          <NumberInput label="Current Age" value={plan.currentAge} onChange={update("currentAge")} min={18} max={70} step={1} suffix="yr" style={styles.halfInput} />
          <NumberInput label="Retirement Age" value={plan.retirementAge} onChange={update("retirementAge")} min={plan.currentAge + 1} max={80} step={1} suffix="yr" style={styles.halfInput} />
        </View>
        <NumberInput label="Current Monthly Expenses" value={plan.monthlyExpenses} onChange={update("monthlyExpenses")} min={5000} max={500000} step={5000} prefix="₹" />
        <NumberInput label="Current Savings / Investments" value={plan.currentSavings} onChange={update("currentSavings")} min={0} max={100000000} step={50000} prefix="₹" />
      </AnimatedCard>

      <AnimatedCard delay={220} style={styles.inputCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Assumptions</Text>
        <View style={styles.inputGrid}>
          <NumberInput label="Inflation Rate" value={plan.inflationRate} onChange={update("inflationRate")} min={2} max={15} step={0.5} suffix="%" style={styles.halfInput} />
          <NumberInput label="Pre-retire Return" value={plan.expectedReturn} onChange={update("expectedReturn")} min={4} max={25} step={0.5} suffix="%" style={styles.halfInput} />
        </View>
        <NumberInput label="Post-retirement Return" value={plan.postRetirementReturn} onChange={update("postRetirementReturn")} min={4} max={15} step={0.5} suffix="%" />
      </AnimatedCard>

      {/* Insights */}
      <AnimatedCard delay={280} style={styles.insightsCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Key Insights</Text>
        {[
          {
            icon: "trending-up",
            label: "Your savings will grow to",
            value: formatCurrency(results.currentSavingsGrown, true),
            color: colors.accent,
          },
          {
            icon: "dollar-sign",
            label: "Without savings, SIP needed",
            value: formatCurrency(results.monthlySIP, true) + "/mo",
            color: colors.warning,
          },
          {
            icon: "check-circle",
            label: "With savings, SIP needed",
            value: formatCurrency(results.sipAfterSavings, true) + "/mo",
            color: colors.primary,
          },
          {
            icon: "activity",
            label: "Monthly expense at retirement",
            value: formatCurrency(results.futureMonthlyCost, true),
            color: "#8B5CF6",
          },
        ].map((ins, i) => (
          <View
            key={i}
            style={[
              styles.insightRow,
              i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
            ]}
          >
            <View style={[styles.insightIcon, { backgroundColor: ins.color + "20" }]}>
              <Feather name={ins.icon as any} size={16} color={ins.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.insightLabel, { color: colors.mutedForeground }]}>{ins.label}</Text>
              <Text style={[styles.insightValue, { color: colors.foreground }]}>{ins.value}</Text>
            </View>
          </View>
        ))}
      </AnimatedCard>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveBtn, { backgroundColor: saved ? colors.accent : colors.primary }]}
        onPress={handleSave}
        activeOpacity={0.8}
      >
        <Feather name={saved ? "check" : "save"} size={18} color="#fff" />
        <Text style={styles.saveBtnText}>{saved ? "Saved!" : "Save Retirement Plan"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  pageTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  pageSub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -8, marginBottom: 4 },
  heroCard: { padding: 20, borderRadius: 20 },
  heroLabel: { fontSize: 13, color: "rgba(255,255,255,0.75)", fontFamily: "Inter_500Medium", marginBottom: 4 },
  heroAmount: { fontSize: 32, color: "#fff", fontFamily: "Inter_700Bold", marginBottom: 16 },
  heroStats: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroStat: { flex: 1, alignItems: "center" },
  heroStatLabel: { fontSize: 10, color: "rgba(255,255,255,0.65)", fontFamily: "Inter_400Regular", marginBottom: 2, textAlign: "center" },
  heroStatVal: { fontSize: 13, color: "#fff", fontFamily: "Inter_700Bold", textAlign: "center" },
  heroDivider: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: "rgba(255,255,255,0.3)" },
  timelineCard: { gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  timeline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  milestone: { alignItems: "center", gap: 4 },
  milestoneCircle: { width: 52, height: 52, borderRadius: 26, justifyContent: "center", alignItems: "center" },
  milestoneAge: { fontSize: 15, fontFamily: "Inter_700Bold" },
  milestoneLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  inputCard: { gap: 14 },
  inputGrid: { flexDirection: "row", gap: 12 },
  halfInput: { flex: 1 },
  insightsCard: { gap: 0 },
  insightRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  insightIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  insightLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  insightValue: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 14, marginBottom: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
