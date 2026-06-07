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
  calculateNewRegimeTax,
  calculateOldRegimeTax,
  formatCurrency,
} from "@/utils/calculations";

export default function TaxScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { taxProfile, updateTaxProfile } = useApp();

  const [profile, setProfile] = useState(taxProfile);
  const [saved, setSaved] = useState(false);

  const update = (key: keyof typeof profile) => (val: number) =>
    setProfile((p) => ({ ...p, [key]: val }));

  const results = useMemo(() => {
    const totalDeductions =
      Math.min(profile.section80C, 150000) +
      Math.min(profile.section80D, 75000) +
      Math.min(profile.nps, 50000) +
      profile.hra +
      Math.min(profile.homeLoanInterest, 200000);

    const oldTax = calculateOldRegimeTax(profile.annualIncome, totalDeductions);
    const newTax = calculateNewRegimeTax(profile.annualIncome);
    const taxSaved = Math.max(0, newTax - oldTax);
    const betterRegime = oldTax <= newTax ? "old" : "new";
    const savings = Math.abs(newTax - oldTax);
    const effectiveOldRate = profile.annualIncome > 0 ? (oldTax / profile.annualIncome) * 100 : 0;
    const effectiveNewRate = profile.annualIncome > 0 ? (newTax / profile.annualIncome) * 100 : 0;
    const taxableOld = Math.max(0, profile.annualIncome - totalDeductions - 50000);
    const taxableNew = Math.max(0, profile.annualIncome - 75000);

    return {
      totalDeductions,
      oldTax,
      newTax,
      taxSaved,
      betterRegime,
      savings,
      effectiveOldRate,
      effectiveNewRate,
      taxableOld,
      taxableNew,
    };
  }, [profile]);

  const handleSave = () => {
    updateTaxProfile(profile);
    setSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setSaved(false), 2000);
  };

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top + 16;

  const deductionItems = [
    {
      key: "section80C" as const,
      label: "Section 80C",
      max: 150000,
      hint: "ELSS, PPF, LIC, EPF, NSC",
      color: colors.primary,
    },
    {
      key: "section80D" as const,
      label: "Section 80D",
      max: 75000,
      hint: "Health insurance premium",
      color: colors.accent,
    },
    {
      key: "nps" as const,
      label: "NPS (80CCD)",
      max: 50000,
      hint: "National Pension System",
      color: "#8B5CF6",
    },
    {
      key: "hra" as const,
      label: "HRA Exemption",
      max: profile.annualIncome * 0.5,
      hint: "House Rent Allowance",
      color: colors.warning,
    },
    {
      key: "homeLoanInterest" as const,
      label: "Home Loan Interest",
      max: 200000,
      hint: "Section 24(b), self-occupied",
      color: "#EF4444",
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Tax Insights</Text>
      <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
        FY 2024-25 · India Income Tax
      </Text>

      {/* Best Regime Banner */}
      <AnimatedCard
        delay={0}
        style={[
          styles.bannerCard,
          { backgroundColor: results.betterRegime === "old" ? colors.accent : colors.primary },
        ]}
      >
        <View style={styles.bannerRow}>
          <View>
            <Text style={styles.bannerLabel}>Recommended for you</Text>
            <Text style={styles.bannerRegime}>
              {results.betterRegime === "old" ? "Old Tax Regime" : "New Tax Regime"}
            </Text>
            <Text style={styles.bannerSaving}>
              Save {formatCurrency(results.savings, true)} vs the other
            </Text>
          </View>
          <View style={styles.bannerBadge}>
            <Feather name="award" size={28} color="rgba(255,255,255,0.85)" />
          </View>
        </View>
      </AnimatedCard>

      {/* Regime Comparison */}
      <AnimatedCard delay={80} style={styles.compareCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tax Comparison</Text>
        <View style={styles.regimeRow}>
          {/* Old Regime */}
          <View
            style={[
              styles.regimeBox,
              {
                backgroundColor: results.betterRegime === "old" ? colors.accent + "15" : colors.muted,
                borderColor: results.betterRegime === "old" ? colors.accent : colors.border,
              },
            ]}
          >
            {results.betterRegime === "old" && (
              <View style={[styles.bestBadge, { backgroundColor: colors.accent }]}>
                <Text style={styles.bestText}>Best</Text>
              </View>
            )}
            <Text style={[styles.regimeName, { color: colors.foreground }]}>Old Regime</Text>
            <Text style={[styles.regimeTax, { color: results.betterRegime === "old" ? colors.accent : colors.foreground }]}>
              {formatCurrency(results.oldTax, true)}
            </Text>
            <Text style={[styles.regimeRate, { color: colors.mutedForeground }]}>
              {results.effectiveOldRate.toFixed(1)}% effective
            </Text>
            <Text style={[styles.regimeTaxable, { color: colors.mutedForeground }]}>
              Taxable: {formatCurrency(results.taxableOld, true)}
            </Text>
          </View>

          {/* New Regime */}
          <View
            style={[
              styles.regimeBox,
              {
                backgroundColor: results.betterRegime === "new" ? colors.primary + "15" : colors.muted,
                borderColor: results.betterRegime === "new" ? colors.primary : colors.border,
              },
            ]}
          >
            {results.betterRegime === "new" && (
              <View style={[styles.bestBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.bestText}>Best</Text>
              </View>
            )}
            <Text style={[styles.regimeName, { color: colors.foreground }]}>New Regime</Text>
            <Text style={[styles.regimeTax, { color: results.betterRegime === "new" ? colors.primary : colors.foreground }]}>
              {formatCurrency(results.newTax, true)}
            </Text>
            <Text style={[styles.regimeRate, { color: colors.mutedForeground }]}>
              {results.effectiveNewRate.toFixed(1)}% effective
            </Text>
            <Text style={[styles.regimeTaxable, { color: colors.mutedForeground }]}>
              Taxable: {formatCurrency(results.taxableNew, true)}
            </Text>
          </View>
        </View>
      </AnimatedCard>

      {/* Annual Income */}
      <AnimatedCard delay={120} style={styles.inputCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Annual Income</Text>
        <NumberInput
          label="Gross Annual Income"
          value={profile.annualIncome}
          onChange={update("annualIncome")}
          min={100000}
          max={10000000}
          step={50000}
          prefix="₹"
        />
        <View style={styles.incomeStat}>
          <View style={[styles.incomeChip, { backgroundColor: colors.muted }]}>
            <Text style={[styles.incomeChipLabel, { color: colors.mutedForeground }]}>Monthly</Text>
            <Text style={[styles.incomeChipVal, { color: colors.foreground }]}>
              {formatCurrency(profile.annualIncome / 12, true)}
            </Text>
          </View>
          <View style={[styles.incomeChip, { backgroundColor: colors.muted }]}>
            <Text style={[styles.incomeChipLabel, { color: colors.mutedForeground }]}>In-hand est.</Text>
            <Text style={[styles.incomeChipVal, { color: colors.foreground }]}>
              {formatCurrency((profile.annualIncome - results.oldTax) / 12, true)}/mo
            </Text>
          </View>
        </View>
      </AnimatedCard>

      {/* Deductions */}
      <AnimatedCard delay={180} style={styles.deductionsCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Deductions (Old Regime)</Text>
        <View style={[styles.totalDeductionRow, { backgroundColor: colors.muted, borderRadius: 10 }]}>
          <Text style={[styles.totalDeductionLabel, { color: colors.mutedForeground }]}>Total Deductions</Text>
          <Text style={[styles.totalDeductionVal, { color: colors.accent }]}>
            {formatCurrency(results.totalDeductions, true)}
          </Text>
        </View>
        {deductionItems.map((item, i) => {
          const val = profile[item.key];
          const cappedMax = Math.min(item.max, 2000000);
          const ratio = cappedMax > 0 ? Math.min(1, val / cappedMax) : 0;
          return (
            <View key={item.key} style={[styles.deductionItem, i < deductionItems.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
              <View style={styles.deductionHeader}>
                <View>
                  <Text style={[styles.deductionName, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.deductionHint, { color: colors.mutedForeground }]}>{item.hint}</Text>
                </View>
                <Text style={[styles.deductionMax, { color: colors.mutedForeground }]}>
                  Max {formatCurrency(Math.min(item.max, 9999999), true)}
                </Text>
              </View>
              <NumberInput
                label=""
                value={val}
                onChange={update(item.key)}
                min={0}
                max={Math.min(item.max, 9999999)}
                step={1000}
                prefix="₹"
              />
              <ProgressBar
                progress={ratio}
                color={item.color}
                height={5}
                showLabel
                style={{ marginTop: 6 }}
              />
            </View>
          );
        })}
      </AnimatedCard>

      {/* Tax Saving Tips */}
      <AnimatedCard delay={260} style={styles.tipsCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Smart Tax Tips</Text>
        {[
          { icon: "trending-up", tip: "Invest ₹1.5L in ELSS funds to maximize 80C deduction", color: colors.primary },
          { icon: "heart", tip: "Buy health insurance for family to claim full 80D deduction", color: "#EF4444" },
          { icon: "briefcase", tip: "Contribute to NPS Tier 1 for extra ₹50K deduction under 80CCD(1B)", color: "#8B5CF6" },
          { icon: "home", tip: "Home loan interest up to ₹2L deductible under section 24(b)", color: colors.warning },
          { icon: "shield", tip: "PPF account offers tax-free returns and 80C deduction benefit", color: colors.accent },
        ].map((tip, i) => (
          <View key={i} style={[styles.tipRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
            <View style={[styles.tipIcon, { backgroundColor: tip.color + "20" }]}>
              <Feather name={tip.icon as any} size={15} color={tip.color} />
            </View>
            <Text style={[styles.tipText, { color: colors.foreground }]}>{tip.tip}</Text>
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
        <Text style={styles.saveBtnText}>{saved ? "Saved!" : "Save Tax Profile"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  pageTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  pageSub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -8, marginBottom: 4 },
  bannerCard: { padding: 20, borderRadius: 20 },
  bannerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bannerLabel: { fontSize: 12, color: "rgba(255,255,255,0.75)", fontFamily: "Inter_500Medium" },
  bannerRegime: { fontSize: 22, color: "#fff", fontFamily: "Inter_700Bold", marginTop: 2 },
  bannerSaving: { fontSize: 13, color: "rgba(255,255,255,0.85)", fontFamily: "Inter_400Regular", marginTop: 4 },
  bannerBadge: { opacity: 0.9 },
  compareCard: { gap: 14 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  regimeRow: { flexDirection: "row", gap: 12 },
  regimeBox: { flex: 1, borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 2, position: "relative", overflow: "hidden" },
  bestBadge: { position: "absolute", top: 0, right: 0, paddingHorizontal: 8, paddingVertical: 4, borderBottomLeftRadius: 10 },
  bestText: { fontSize: 10, color: "#fff", fontFamily: "Inter_700Bold" },
  regimeName: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  regimeTax: { fontSize: 20, fontFamily: "Inter_700Bold", marginTop: 4 },
  regimeRate: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  regimeTaxable: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  inputCard: { gap: 12 },
  incomeStat: { flexDirection: "row", gap: 10 },
  incomeChip: { flex: 1, borderRadius: 10, padding: 10, gap: 2 },
  incomeChipLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  incomeChipVal: { fontSize: 14, fontFamily: "Inter_700Bold" },
  deductionsCard: { gap: 14 },
  totalDeductionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10 },
  totalDeductionLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  totalDeductionVal: { fontSize: 16, fontFamily: "Inter_700Bold" },
  deductionItem: { paddingVertical: 14, gap: 10 },
  deductionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  deductionName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  deductionHint: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  deductionMax: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "right" },
  tipsCard: { gap: 0 },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 12 },
  tipIcon: { width: 30, height: 30, borderRadius: 8, justifyContent: "center", alignItems: "center", marginTop: 1, flexShrink: 0 },
  tipText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 14, marginBottom: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
