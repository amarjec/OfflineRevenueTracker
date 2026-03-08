import React, {useState} from 'react';
import {Alert, KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import FieldInput from '../components/FieldInput';
import PrimaryButton from '../components/PrimaryButton';
import ScreenContainer from '../components/ScreenContainer';
import {addExpense} from '../db/repositories';
import {SPACING} from '../constants/theme';

export default function AddExpenseScreen({navigation}) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!description.trim()) {
      Alert.alert('Description required');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      Alert.alert('Enter a valid amount');
      return;
    }

    setSaving(true);
    try {
      await addExpense({description: description.trim(), amount: Number(amount)});
      navigation.goBack();
    } catch (e) {
      Alert.alert('Save failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.wrap}>
        <FieldInput label="Description" value={description} onChangeText={setDescription} placeholder="Electricity, fuel, etc." />
        <FieldInput label="Amount" value={amount} onChangeText={setAmount} placeholder="0" keyboardType="decimal-pad" />
        <PrimaryButton label={saving ? 'Saving...' : 'Save Expense'} onPress={onSave} />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: SPACING.md,
  },
});
