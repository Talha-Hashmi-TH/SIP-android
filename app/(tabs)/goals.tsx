import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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
import { NumberInput } from "@/components/ui/NumberInput";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useApp, type FinancialGoal } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { formatCurrency, formatDate, goalProgress } from "@/utils/calculations";

type Category = FinancialGoal["category"];

const CATEGORIES: { key: Category; label: string; icon: string; color: string }[] = [
  { key: "home", label: "Home", icon: "home", color: "#1B4FD8" },
  { key: "education", label: "Education", icon: "book", color: "#10B981" },
  { key: "travel", label: "Travel", icon: "map", color: "#F59E0B" },
  { key: "emergency", label: "Emergency", icon: "shield", color: "#EF4444" },
  { key: "vehicle", label: "Vehicle", icon: "truck", color: "#8B5CF6" },
  { key: "retirement", label: "Retire", icon: "sun", color: "#F97316" },
  { key: "other", label: "Other", icon: "star", color: "#6B7280" },
];

function getCat(key: Category) {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];
}

export default function GoalsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { goals, addGoal, updateGoal, deleteGoal } = useApp();

  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    targetAmount: 500000,
    currentAmount: 0,
    targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 3).toISOString().split("T")[0],
    category: "other" as Category,
  });

  const resetForm = () => {
    setForm({ name: "", targetAmount: 500000, currentAmount: 0, targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 3).toISOString().split("T")[0], category: "other" });
    setEditingId(null);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      Alert.alert("Name required", "Please enter a goal name.");
      return;
    }
    if (editingId) {
      updateGoal(editingId, { ...form });
    } else {
      addGoal({ ...form, targetDate: form.targetDate + "T00:00:00.000Z" });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAdd(false);
    resetForm();
  };

  const handleEdit = (goal: FinancialGoal) => {
    setForm({
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      targetDate: goal.targetDate.split("T")[0],
      category: goal.category,
    });
    setEditingId(goal.id);
    setShowAdd(true);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Delete Goal", `Remove "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => { deleteGoal(id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } },
    ]);
  };

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top + 16;

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalCurrent = goals.reduce((s, g) => s + g.currentAmount, 0);
  const overallProgress = totalTarget > 0 ? totalCurrent / totalTarget : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>Financial Goals</Text>
          <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
            {goals.length} goals tracked
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => { resetForm(); setShowAdd(true); }}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Summary Card */}
      {goals.length > 0 && (
        <AnimatedCard delay={0} style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.summaryLabel}>Overall Progress</Text>
          <Text style={styles.summaryAmount}>{formatCurrency(totalCurrent, true)}</Text>
          <Text style={styles.summaryTarget}>of {formatCurrency(totalTarget, true)} goal</Text>
          <ProgressBar
            progress={overallProgress}
            color="rgba(255,255,255,0.5)"
            height={8}
            style={{ marginTop: 12 }}
          />
          <Text style={styles.summaryPct}>{Math.round(overallProgress * 100)}% complete</Text>
        </AnimatedCard>
      )}

      {/* Add/Edit Form */}
      {showAdd && (
        <AnimatedCard delay={0} style={styles.formCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {editingId ? "Edit Goal" : "New Goal"}
          </Text>

          <TextInput
            placeholder="Goal name (e.g. Dream Home)"
            placeholderTextColor={colors.mutedForeground}
            value={form.name}
            onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
            style={[styles.nameInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
          />

          {/* Category */}
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.catRow}>
              {CATEGORIES.map((c) => {
                const selected = form.category === c.key;
                return (
                  <TouchableOpacity
                    key={c.key}
                    style={[styles.catChip, { backgroundColor: selected ? c.color : colors.muted, borderColor: selected ? c.color : colors.border }]}
                    onPress={() => setForm((f) => ({ ...f, category: c.key }))}
                    activeOpacity={0.7}
                  >
                    <Feather name={c.icon as any} size={14} color={selected ? "#fff" : colors.mutedForeground} />
                    <Text style={[styles.catLabel, { color: selected ? "#fff" : colors.mutedForeground }]}>{c.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <NumberInput label="Target Amount" value={form.targetAmount} onChange={(v) => setForm((f) => ({ ...f, targetAmount: v }))} min={1000} max={100000000} step={10000} prefix="₹" />
          <NumberInput label="Current Savings" value={form.currentAmount} onChange={(v) => setForm((f) => ({ ...f, currentAmount: v }))} min={0} max={form.targetAmount} step={1000} prefix="₹" />

          <View>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Target Date (YYYY-MM-DD)</Text>
            <TextInput
              value={form.targetDate}
              onChangeText={(t) => setForm((f) => ({ ...f, targetDate: t }))}
              placeholder="2028-01-01"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.nameInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.formBtns}>
            <TouchableOpacity
              style={[styles.cancelBtn, { borderColor: colors.border }]}
              onPress={() => { setShowAdd(false); resetForm(); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
                {editingId ? "Update" : "Add Goal"}
              </Text>
            </TouchableOpacity>
          </View>
        </AnimatedCard>
      )}

      {/* Goals List */}
      {goals.length === 0 && !showAdd && (
        <AnimatedCard delay={80} style={styles.emptyCard}>
          <Feather name="flag" size={36} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No goals yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Set financial goals to track your progress toward wealth
          </Text>
        </AnimatedCard>
      )}

      {goals.map((goal, i) => {
        const cat = getCat(goal.category);
        const p = goalProgress(goal.currentAmount, goal.targetAmount);
        const done = p >= 1;
        return (
          <AnimatedCard key={goal.id} delay={i * 50} style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <View style={[styles.catIcon, { backgroundColor: cat.color + "20" }]}>
                <Feather name={cat.icon as any} size={18} color={cat.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.goalName, { color: colors.foreground }]}>{goal.name}</Text>
                <Text style={[styles.goalCat, { color: colors.mutedForeground }]}>
                  {cat.label} · By {formatDate(goal.targetDate)}
                </Text>
              </View>
              {done && (
                <View style={[styles.doneBadge, { backgroundColor: colors.accent + "20" }]}>
                  <Feather name="check" size={12} color={colors.accent} />
                </View>
              )}
              <TouchableOpacity onPress={() => handleEdit(goal)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Feather name="edit-2" size={15} color={colors.mutedForeground} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(goal.id, goal.name)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Feather name="trash-2" size={15} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            <View style={styles.goalAmounts}>
              <Text style={[styles.goalCurrent, { color: cat.color }]}>
                {formatCurrency(goal.currentAmount, true)}
              </Text>
              <Text style={[styles.goalSlash, { color: colors.mutedForeground }]}>
                / {formatCurrency(goal.targetAmount, true)}
              </Text>
            </View>

            <ProgressBar
              progress={p}
              color={cat.color}
              height={8}
              showLabel
              style={{ marginTop: 8 }}
            />

            <Text style={[styles.goalRemaining, { color: colors.mutedForeground }]}>
              {done
                ? "Goal achieved!"
                : `${formatCurrency(goal.targetAmount - goal.currentAmount, true)} remaining`}
            </Text>
          </AnimatedCard>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pageTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  pageSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  addBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  summaryCard: { padding: 20, borderRadius: 20 },
  summaryLabel: { fontSize: 12, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_500Medium" },
  summaryAmount: { fontSize: 30, color: "#fff", fontFamily: "Inter_700Bold", marginTop: 4 },
  summaryTarget: { fontSize: 13, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" },
  summaryPct: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontFamily: "Inter_500Medium", marginTop: 6 },
  formCard: { gap: 14 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  nameInput: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  inputLabel: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 4, marginTop: -6 },
  catRow: { flexDirection: "row", gap: 8, paddingBottom: 4 },
  catChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  catLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  formBtns: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, justifyContent: "center", alignItems: "center" },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  saveBtn: { flex: 2, height: 46, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  emptyCard: { alignItems: "center", gap: 10, paddingVertical: 40 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  goalCard: { gap: 6 },
  goalHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  catIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  goalName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  goalCat: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  doneBadge: { width: 24, height: 24, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  goalAmounts: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  goalCurrent: { fontSize: 20, fontFamily: "Inter_700Bold" },
  goalSlash: { fontSize: 14, fontFamily: "Inter_400Regular" },
  goalRemaining: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
});
