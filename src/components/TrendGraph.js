import React from 'react';
import {StyleSheet, View} from 'react-native';
import {COLORS, RADIUS, SPACING} from '../constants/theme';

export default function TrendGraph({data}) {
  const peak = Math.max(...data.map(d => d.totalSale), 1);

  return (
    <View style={styles.card}>
      <View style={styles.graphFrame}>
        {data.map(d => (
          <View
            key={d.date}
            style={[
              styles.bar,
              {
                height: Math.max(10, (d.totalSale / peak) * 110),
                opacity: d.totalSale === 0 ? 0.22 : 1,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  graphFrame: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  bar: {
    width: 8,
    borderRadius: 6,
    backgroundColor: COLORS.text,
  },
});
