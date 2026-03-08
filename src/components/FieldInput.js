import React from 'react';
import {StyleSheet, Text, TextInput, View} from 'react-native';
import {COLORS, FONT, RADIUS, SPACING} from '../constants/theme';

export default function FieldInput({label, value, onChangeText, placeholder, keyboardType = 'default'}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: SPACING.md,
  },
  label: {
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontSize: FONT.body,
    fontWeight: '600',
  },
  input: {
    height: 52,
    borderRadius: RADIUS.md,
    borderColor: COLORS.border,
    borderWidth: 1,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.md,
    fontSize: FONT.body,
    color: COLORS.text,
  },
});
