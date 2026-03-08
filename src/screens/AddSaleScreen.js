import React, {useMemo, useState} from 'react';
import {Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import ScreenContainer from '../components/ScreenContainer';
import FieldInput from '../components/FieldInput';
import PrimaryButton from '../components/PrimaryButton';
import {addSale} from '../db/repositories';
import {COLORS, FONT, RADIUS, SPACING} from '../constants/theme';
import {formatINR} from '../utils/date';

const defaultItem = () => ({description: '', selling_price: ''});

export default function AddSaleScreen({navigation}) {
  const [items, setItems] = useState([defaultItem()]);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [profit, setProfit] = useState('');
  const [saving, setSaving] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.selling_price || 0), 0),
    [items],
  );

  const updateItem = (index, key, value) => {
    setItems(prev => {
      const next = [...prev];
      next[index] = {...next[index], [key]: value};
      return next;
    });
  };

  const addItemRow = () => setItems(prev => [...prev, defaultItem()]);

  const onSave = async () => {
    if (items.some(i => !i.description.trim())) {
      Alert.alert('Each item needs a description');
      return;
    }
    if (items.some(i => !i.selling_price || Number(i.selling_price) <= 0)) {
      Alert.alert('Each item needs a valid selling price');
      return;
    }
    if (paymentMode === 'Online' && !beneficiaryName.trim()) {
      Alert.alert('Please enter beneficiary name for Online payment');
      return;
    }

    setSaving(true);
    try {
      await addSale({
        items: items.map(i => ({description: i.description.trim(), selling_price: Number(i.selling_price)})),
        paymentMode,
        beneficiaryName: paymentMode === 'Online' ? beneficiaryName : '',
        profit,
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Save failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{flex: 1}}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {items.map((item, index) => (
            <View key={`item-${index}`} style={styles.itemCard}>
              <Text style={styles.itemTitle}>Item {index + 1}</Text>
              <FieldInput
                label="Description"
                value={item.description}
                onChangeText={text => updateItem(index, 'description', text)}
                placeholder="Product or service"
              />
              <FieldInput
                label="Selling Price"
                value={item.selling_price}
                onChangeText={text => updateItem(index, 'selling_price', text)}
                placeholder="0"
                keyboardType="decimal-pad"
              />
            </View>
          ))}

          <Pressable onPress={addItemRow} style={styles.addItemButton}>
            <Text style={styles.addItemText}>Add Another Item</Text>
          </Pressable>

          <Text style={styles.sectionTitle}>Payment Mode</Text>
          <View style={styles.pillRow}>
            {['Cash', 'Udhar', 'Online'].map(mode => (
              <Pressable
                key={mode}
                onPress={() => setPaymentMode(mode)}
                style={[styles.pill, paymentMode === mode && styles.pillActive]}>
                <Text style={[styles.pillText, paymentMode === mode && styles.pillTextActive]}>{mode}</Text>
              </Pressable>
            ))}
          </View>

          {paymentMode === 'Online' && (
            <FieldInput
              label="Beneficiary Name"
              value={beneficiaryName}
              onChangeText={setBeneficiaryName}
              placeholder="Type beneficiary name"
            />
          )}

          <FieldInput
            label="Profit (Optional)"
            value={profit}
            onChangeText={setProfit}
            placeholder="Can be added later"
            keyboardType="decimal-pad"
          />

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total Sale</Text>
            <Text style={styles.totalValue}>{formatINR(total)}</Text>
          </View>

          <PrimaryButton label={saving ? 'Saving...' : 'Save Sale'} onPress={onSave} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 36,
  },
  itemCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    marginBottom: SPACING.md,
  },
  itemTitle: {
    fontSize: FONT.body,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  addItemButton: {
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  addItemText: {
    fontSize: FONT.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: FONT.body,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  pillRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  pill: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.card,
  },
  pillActive: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },
  pillText: {
    color: COLORS.text,
    fontSize: FONT.body,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#FFF',
  },
  totalCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    marginBottom: SPACING.md,
  },
  totalLabel: {
    color: COLORS.muted,
    fontSize: FONT.body,
  },
  totalValue: {
    marginTop: 4,
    color: COLORS.text,
    fontSize: FONT.metric,
    fontWeight: '700',
  },
});
