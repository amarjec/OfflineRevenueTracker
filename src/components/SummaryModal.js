import React from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {COLORS, FONT, RADIUS, SPACING} from '../constants/theme';
import {formatINR} from '../utils/date';

function Row({title, value, subtitle}) {
  return (
    <View style={styles.row}>
      <View style={{flex: 1}}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <Text style={styles.rowValue}>{formatINR(value)}</Text>
    </View>
  );
}

export default function SummaryModal({visible, onClose, summary}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Today Summary</Text>
          <Row title="Total Sale" value={summary.totalSale} subtitle={`Cash ${formatINR(summary.cashSale)} + Online ${formatINR(summary.onlineSale)}`} />
          <Row title="Total Profit" value={summary.totalProfit} />
          <Row title="Total Udhar" value={summary.udharSale} />
          <Row title="Total Expenses" value={summary.totalExpenses} />

          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONT.subtitle,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  rowTitle: {
    fontSize: FONT.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  subtitle: {
    marginTop: 2,
    fontSize: FONT.caption,
    color: COLORS.muted,
  },
  rowValue: {
    fontSize: FONT.body,
    color: COLORS.text,
    fontWeight: '700',
  },
  closeButton: {
    marginTop: SPACING.sm,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: FONT.body,
    color: '#FFF',
    fontWeight: '600',
  },
});
