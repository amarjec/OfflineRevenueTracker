import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {COLORS, FONT, RADIUS, SPACING} from '../constants/theme';

export default function PrimaryButton({label, onPress, secondary = false}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, secondary ? styles.secondary : styles.primary]}>
      <Text style={[styles.label, secondary ? styles.secondaryLabel : styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
  },
  primary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  secondary: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: FONT.body,
    fontWeight: '600',
  },
  primaryLabel: {
    color: '#FFF',
  },
  secondaryLabel: {
    color: COLORS.text,
  },
});
