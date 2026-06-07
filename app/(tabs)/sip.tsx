import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AnimatedCard } from "@/components/ui/AnimatedCard";
import { BarChart } from "@/components/ui/BarChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  calculateSIPMaturity,
  formatCurrency,
  sipYearlyGrowth,
  totalInvested,
} from "@/utils/calculations";

export default function SIPScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sipPlans, addSIPPlan, deleteSIPPlan } = useApp();

  const [monthly, setMonthly] = useState(10000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const [showAddForm, setShowAddForm] = useState(false);
  const [planName, setPlanName] = useState("");

  const maturity = useMemo(() => calculateSIPMaturity(monthly, rate, years), [monthly, rate, years]);
  const invested = useMemo(() => totalInvested(monthly, years), [monthly, years]);
  const returns = maturity - invested;
  const returnPct = invested > 0 ? (returns / invested) * 100 : 0;

  const chartData = useMemo(() => {
    const growth = sipYearlyGrowth(monthly, rate, Math.min(years, 10));
    const step = Math.max(1, Math.floor(years / 6));
    return growth
      .filter((_, i) => (i + 1) % step === 0 || i === growth.length - 1)
      .map((d) => ({ label: `Y${d.year}`, value: d.value, color: colors.primary }));
  }, [monthly, rate, years, colors]);

  const handleSave = () => {
    if (!planName.trim()) {
      Alert.alert("Name required", "Please enter a name for your SIP plan.");
      return;
    }
    addSIPPlan({
      name: planName.trim(),
      monthlyAmount: monthly,
      expectedReturn: rate,
      tenureYears: years,
      startDate: new Date().toISOString(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPlanName("");
    setShowAddForm(false);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Delete Plan", `Remove "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteSIPPlan(id);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        },
      },
    ]);
  };

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top + 16;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>SIP Calculator</Text>
      <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
        Plan your systematic investment
      </Text>

      {/* Calculator Inputs */}
      <AnimatedCard delay={0} style={styles.calcCard}>
        <NumberInput
          label="Monthly Investment"
          value={monthly}
          onChange={setMonthly}
          min={500}
          max={1000000}
          step={500}
          prefix="₹"
        />
        <View style={styles.row2}>
          <NumberInput
            label="Expected Return"
            value={rate}
            onChange={setRate}
            min={1}
            max={30}
            step={0.5}
            suffix="% p.a."
            style={{ flex: 1 }}
          />
          <NumberInput
            label="Time Period"
            value={years}
            onChange={setYears}
            min={1}
            max={40}
            step={1}
            suffix="yrs"
            style={{ flex: 1 }}
          />
        </View>
      </AnimatedCard>

      {/* Results */}
      <AnimatedCard delay={80} style={[styles.resultCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.resultHeading}>Maturity Value</Text>
        <Text style={styles.resultAmount}>{formatCurrency(maturity, true)}</Text>
        <View style={styles.resultRow}>
          <View style={styles.resultStat}>
            <Text style={styles.resultStatLabel}>Invested</Text>
            <Text style={styles.resultStatVal}>{formatCurrency(invested, true)}</Text>
          </View>
          <View style={styles.resultDivider} />
          <View style={styles.resultStat}>
            <Text style={styles.resultStatLabel}>Returns</Text>
            <Text style={[styles.resultStatVal, { color: "#6EE7C1" }]}>
              {formatCurrency(returns, true)}
            </Text>
          </View>
          <View style={styles.resultDivider} />
          <View style={styles.resultStat}>
            <Text style={styles.resultStatLabel}>Gain</Text>
            <Text style={[styles.resultStatVal, { color: "#6EE7C1" }]}>
              +{returnPct.toFixed(1)}%
            </Text>
          </View>
        </View>
        <View style={{ marginTop: 12 }}>
          <ProgressBar
            progress={invested / maturity}
            color="rgba(255,255,255,0.4)"
            height={6}
            animated
          />
          <View style={[styles.splitLabels]}>
            <Text style={styles.splitLabel}>Invested {Math.round((invested / maturity) * 100)}%</Text>
            <Text style={styles.splitLabel}>Returns {Math.round((returns / maturity) * 100)}%</Text>
          </View>
        </View>
      </AnimatedCard>

      {/* Growth Chart */}
      <AnimatedCard delay={160}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Growth Projection</Text>
        <BarChart data={chartData} height={100} formatValue={(v) => formatCurrency(v, true)} />
      </AnimatedCard>

      {/* Preset chips */}
      <AnimatedCard delay={200} style={styles.presetsCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Presets</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
          {[
            { label: "₹5K × 5yr", m: 5000, r: 12, y: 5 },
            { label: "₹10K × 10yr", m: 10000, r: 12, y: 10 },
            { label: "₹25K × 15yr", m: 25000, r: 12, y: 15 },
            { label: "₹50K × 20yr", m: 50000, r: 12, y: 20 },
            { label: "₹1L × 25yr", m: 100000, r: 12, y: 25 },
          ].map((p, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.chip, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              onPress={() => { setMonthly(p.m); setRate(p.r); setYears(p.y); Haptics.selectionAsync(); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, { color: colors.primary }]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </AnimatedCard>

      {/* Save Plan */}
      <AnimatedCard delay={240}>
        {showAddForm ? (
          <View style={styles.addForm}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Save This Plan</Text>
            <TextInput
              placeholder="Plan name (e.g. Child Education)"
              placeholderTextColor={colors.mutedForeground}
              value={planName}
              onChangeText={setPlanName}
              style={[styles.nameInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            />
            <View style={styles.formBtns}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setShowAddForm(false)}
                activeOpacity={0.7}
              >
                <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={handleSave}
                activeOpacity={0.8}
              >
                <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save Plan</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.addPlanBtn, { borderColor: colors.primary }]}
            onPress={() => setShowAddForm(true)}
            activeOpacity={0.7}
          >
            <Feather name="plus" size={18} color={colors.primary} />
            <Text style={[styles.addPlanText, { color: colors.primary }]}>Save This SIP Plan</Text>
          </TouchableOpacity>
        )}
      </AnimatedCard>

      {/* Saved Plans */}
      {sipPlans.length > 0 && (
        <AnimatedCard delay={300} style={styles.savedCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Saved Plans</Text>
          {sipPlans.map((plan, i) => {
            const m = calculateSIPMaturity(plan.monthlyAmount, plan.expectedReturn, plan.tenureYears);
            const inv = totalInvested(plan.monthlyAmount, plan.tenureYears);
            return (
              <View
                key={plan.id}
                style={[styles.planItem, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}
              >
                <View style={styles.planRow}>
                  <View style={[styles.planDot, { backgroundColor: colors.primary }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.planName, { color: colors.foreground }]}>{plan.name}</Text>
                    <Text style={[styles.planMeta, { color: colors.mutedForeground }]}>
                      {formatCurrency(plan.monthlyAmount, true)}/mo · {plan.expectedReturn}% · {plan.tenureYears}yr
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={[styles.planMaturity, { color: colors.primary }]}>{formatCurrency(m, true)}</Text>
                    <Text style={[styles.planReturn, { color: colors.accent }]}>
                      +{formatCurrency(m - inv, true)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDelete(plan.id, plan.name)}
                    style={styles.deleteBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather name="trash-2" size={15} color={colors.mutedForeground} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </AnimatedCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  pageTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  pageSub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -8, marginBottom: 4 },
  calcCard: { gap: 14 },
  row2: { flexDirection: "row", gap: 12 },
  resultCard: { padding: 20, borderRadius: 20 },
  resultHeading: { fontSize: 13, color: "rgba(255,255,255,0.75)", fontFamily: "Inter_500Medium", marginBottom: 4 },
  resultAmount: { fontSize: 32, color: "#fff", fontFamily: "Inter_700Bold", marginBottom: 16 },
  resultRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  resultStat: { flex: 1, alignItems: "center" },
  resultStatLabel: { fontSize: 11, color: "rgba(255,255,255,0.65)", fontFamily: "Inter_400Regular", marginBottom: 2 },
  resultStatVal: { fontSize: 13, color: "#fff", fontFamily: "Inter_700Bold" },
  resultDivider: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: "rgba(255,255,255,0.25)" },
  splitLabels: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  splitLabel: { fontSize: 10, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  presetsCard: { gap: 0 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  addPlanBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1.5, borderStyle: "dashed" },
  addPlanText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addForm: { gap: 12 },
  nameInput: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  formBtns: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, justifyContent: "center", alignItems: "center" },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  saveBtn: { flex: 2, height: 46, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  savedCard: { gap: 12 },
  planItem: { paddingVertical: 12 },
  planRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  planDot: { width: 8, height: 8, borderRadius: 4 },
  planName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  planMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  planMaturity: { fontSize: 14, fontFamily: "Inter_700Bold" },
  planReturn: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  deleteBtn: { padding: 6 },
});
