import React, {useCallback, useMemo, useState} from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import ScreenContainer from '../components/ScreenContainer';
import SummaryModal from '../components/SummaryModal';
import TrendGraph from '../components/TrendGraph';
import PrimaryButton from '../components/PrimaryButton';
import {
  getSalesTrend,
  getTodaySummary,
  getTodayTimeline,
  updateTransactionProfit,
} from '../db/repositories';
import {COLORS, FONT, RADIUS, SPACING} from '../constants/theme';
import {formatINR} from '../utils/date';

export default function HomeScreen({navigation}) {
  const [summary, setSummary] = useState({
    totalSale: 0,
    cashSale: 0,
    onlineSale: 0,
    udharSale: 0,
    totalProfit: 0,
    totalExpenses: 0,
  });
  const [timeline, setTimeline] = useState([]);
  const [trend, setTrend] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [editTx, setEditTx] = useState(null);
  const [profitInput, setProfitInput] = useState('');

  const load = useCallback(async () => {
    const [s, t, tr] = await Promise.all([getTodaySummary(), getTodayTimeline(), getSalesTrend(14)]);
    setSummary(s);
    setTimeline(t);
    setTrend(tr);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openEdit = tx => {
    setEditTx(tx);
    setProfitInput(tx.profit == null ? '' : String(tx.profit));
  };

  const saveEdit = async () => {
    if (!editTx) {
      return;
    }
    await updateTransactionProfit(editTx.id, profitInput);
    setEditTx(null);
    setProfitInput('');
    load();
  };

  const summaryText = useMemo(() => `${formatINR(summary.totalSale)} today`, [summary.totalSale]);

  return (
    <ScreenContainer>
      <Pressable onPress={() => setModalOpen(true)} style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Today Sale</Text>
        <Text style={styles.summaryValue}>{summaryText}</Text>
        <Text style={styles.summarySub}>Tap to view full summary</Text>
      </Pressable>

      <SummaryModal visible={modalOpen} onClose={() => setModalOpen(false)} summary={summary} />

      <TrendGraph data={trend} />

      <Text style={styles.sectionTitle}>Today Activity</Text>
      <FlatList
        data={timeline}
        keyExtractor={item => `${item.type}-${item.id}`}
        contentContainerStyle={styles.listContent}
        renderItem={({item}) => {
          if (item.type === 'expense') {
            return (
              <View style={styles.rowCard}>
                <View>
                  <Text style={styles.rowTitle}>Expense</Text>
                  <Text style={styles.rowSubtitle}>{item.description}</Text>
                </View>
                <Text style={styles.expenseAmount}>-{formatINR(item.amount)}</Text>
              </View>
            );
          }

          return (
            <Pressable onPress={() => openEdit(item)} style={styles.rowCard}>
              <View style={{flex: 1}}>
                <Text style={styles.rowTitle}>Sale ({item.payment_mode})</Text>
                <Text style={styles.rowSubtitle}>
                  {item.beneficiary_name ? `To ${item.beneficiary_name} · ` : ''}
                  Profit: {item.profit == null ? 'Not added' : formatINR(item.profit)}
                </Text>
              </View>
              <Text style={styles.saleAmount}>{formatINR(item.total_amount)}</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No entries for today.</Text>}
      />

      <View style={styles.actionRow}>
        <View style={{flex: 1}}>
          <PrimaryButton label="Add Sale" onPress={() => navigation.navigate('AddSale')} />
        </View>
        <View style={{width: SPACING.sm}} />
        <View style={{flex: 1}}>
          <PrimaryButton secondary label="Add Expense" onPress={() => navigation.navigate('AddExpense')} />
        </View>
      </View>

      <Modal visible={!!editTx} transparent animationType="fade" onRequestClose={() => setEditTx(null)}>
        <View style={styles.overlay}>
          <View style={styles.editCard}>
            <Text style={styles.editTitle}>Edit Profit</Text>
            <Text style={styles.editSub}>Add or update final profit for this sale.</Text>
            <TextInput
              value={profitInput}
              onChangeText={setProfitInput}
              keyboardType="decimal-pad"
              placeholder="Enter profit"
              style={styles.editInput}
              placeholderTextColor={COLORS.muted}
            />
            <View style={styles.editActions}>
              <Pressable style={styles.editCancel} onPress={() => setEditTx(null)}>
                <Text style={styles.editCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.editSave} onPress={saveEdit}>
                <Text style={styles.editSaveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  summaryLabel: {
    fontSize: FONT.body,
    color: COLORS.muted,
  },
  summaryValue: {
    fontSize: FONT.metric,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 4,
  },
  summarySub: {
    marginTop: 6,
    fontSize: FONT.caption,
    color: COLORS.muted,
  },
  sectionTitle: {
    fontSize: FONT.subtitle,
    color: COLORS.text,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  listContent: {
    paddingBottom: 112,
  },
  rowCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  rowTitle: {
    fontSize: FONT.body,
    color: COLORS.text,
    fontWeight: '700',
  },
  rowSubtitle: {
    marginTop: 2,
    fontSize: FONT.caption,
    color: COLORS.muted,
  },
  saleAmount: {
    fontSize: FONT.body,
    color: COLORS.success,
    fontWeight: '700',
  },
  expenseAmount: {
    fontSize: FONT.body,
    color: COLORS.danger,
    fontWeight: '700',
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: FONT.body,
    paddingVertical: SPACING.lg,
    textAlign: 'center',
  },
  actionRow: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.md,
    flexDirection: 'row',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  editCard: {
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
  },
  editTitle: {
    fontSize: FONT.subtitle,
    color: COLORS.text,
    fontWeight: '700',
  },
  editSub: {
    fontSize: FONT.caption,
    color: COLORS.muted,
    marginTop: 6,
  },
  editInput: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.md,
    fontSize: FONT.body,
    color: COLORS.text,
  },
  editActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  editCancel: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editCancelText: {
    fontSize: FONT.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  editSave: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editSaveText: {
    fontSize: FONT.body,
    color: '#FFF',
    fontWeight: '600',
  },
});
