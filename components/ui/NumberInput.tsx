import React from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  style?: ViewStyle;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  prefix,
  suffix,
  style,
}: NumberInputProps) {
  const colors = useColors();

  const increment = () => onChange(Math.min(max, value + step));
  const decrement = () => onChange(Math.max(min, value - step));

  const handleText = (text: string) => {
    const num = parseFloat(text.replace(/[^0-9.]/g, ""));
    if (!isNaN(num)) onChange(Math.min(max, Math.max(min, num)));
  };

  return (
    <View style={[styles.wrapper, style]}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={[styles.row, { borderColor: colors.border, backgroundColor: colors.muted }]}>
        <TouchableOpacity
          onPress={decrement}
          style={[styles.btn, { backgroundColor: colors.secondary }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.btnText, { color: colors.primary }]}>−</Text>
        </TouchableOpacity>
        <View style={styles.inputRow}>
          {prefix && <Text style={[styles.prefix, { color: colors.foreground }]}>{prefix}</Text>}
          <TextInput
            value={String(value)}
            onChangeText={handleText}
            keyboardType="numeric"
            style={[styles.input, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
            selectTextOnFocus
          />
          {suffix && <Text style={[styles.suffix, { color: colors.mutedForeground }]}>{suffix}</Text>}
        </View>
        <TouchableOpacity
          onPress={increment}
          style={[styles.btn, { backgroundColor: colors.secondary }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.btnText, { color: colors.primary }]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    height: 48,
  },
  btn: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { fontSize: 22, fontFamily: "Inter_600SemiBold", lineHeight: 26 },
  inputRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  prefix: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  input: {
    fontSize: 16,
    textAlign: "center",
    minWidth: 60,
    maxWidth: 120,
  },
  suffix: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
