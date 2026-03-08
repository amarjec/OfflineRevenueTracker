import React from 'react';
import {SafeAreaView, StyleSheet, View} from 'react-native';
import {COLORS, SPACING} from '../constants/theme';

export default function ScreenContainer({children}) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.inner}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  inner: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
  },
});
