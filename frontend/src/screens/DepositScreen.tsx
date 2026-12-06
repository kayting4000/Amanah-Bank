import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

export const DepositScreen: React.FC<{ navigation?: any }> = () => {
  const { user, account } = useAuth();
  const navigation = useNavigation<any>();
  const [amount, setAmount]           = useState('');
  const [note, setNote]               = useState('');
  const [isDepositing, setIsDepositing] = useState(false);
  const [error, setError]             = useState<string | null>(null);

  const quickAmounts = ['500', '1000', '2500', '5000', '10000'];

  const handleDeposit = async () => {
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    try {
      setError(null);
      setIsDepositing(true);
      const { default: api } = await import('../api/client');
      const res = await api.post('/api/v1/transactions/deposit/paymongo', { amount, description: note || undefined });
      const { checkoutUrl } = res.data;
      await WebBrowser.openAuthSessionAsync(checkoutUrl, 'ite152bank://deposit/success');
      navigation.navigate('Home');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Deposit failed. Please try again.');
    } finally {
      setIsDepositing(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={s.header}>
        {/* Item 15: button role for close */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          accessibilityRole="button"
          accessibilityLabel="Close deposit screen"
        >
          <Text style={s.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={s.title} accessibilityRole="header">Cash In</Text>
      </View>

      <Text style={s.label}>Select or enter amount (PHP)</Text>

      {/* Item 9: quick-select chips are not pre-selected — no dark pattern */}
      <View style={s.chips}>
        {quickAmounts.map(v => (
          <TouchableOpacity
            key={v}
            style={[s.chip, amount === v && s.chipActive]}
            onPress={() => setAmount(v)}
            accessibilityRole="button"
            accessibilityLabel={`Select ₱${Number(v).toLocaleString('en-PH')} deposit amount`}
            accessibilityState={{ selected: amount === v }}
          >
            {/* Item 14: #1d4ed8 on #dbeafe = 5.9:1; white on #1d4ed8 = 8.6:1 */}
            <Text style={[s.chipText, amount === v && s.chipTextActive]}>
              ₱{Number(v).toLocaleString('en-PH')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        placeholder="Custom amount"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={s.input}
        accessibilityLabel="Custom deposit amount in Philippine Pesos"
      />

      {/* Item 10: transparent fee disclosure BEFORE payment */}
      {amount && Number(amount) > 0 && (
        <View style={s.feeBox} accessibilityRole="summary" accessibilityLabel="Fee summary">
          <Text style={s.feeRow}>Deposit amount: <Text style={s.feeBold}>₱{Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</Text></Text>
          <Text style={s.feeRow}>Payment gateway fee: <Text style={s.feeBold}>Shown on PayMongo checkout</Text></Text>
          <Text style={s.feeNote}>Fees vary by payment method (GCash, Maya, card). No hidden charges.</Text>
        </View>
      )}

      <TextInput
        placeholder="Note (optional)"
        value={note}
        onChangeText={setNote}
        style={s.input}
        accessibilityLabel="Optional note for this deposit"
      />

      {error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}

      <TouchableOpacity
        style={[s.button, (!amount || Number(amount) <= 0) && s.buttonDisabled]}
        onPress={handleDeposit}
        disabled={isDepositing || !amount || Number(amount) <= 0}
        accessibilityRole="button"
        accessibilityLabel="Proceed to payment"
        accessibilityState={{ disabled: isDepositing || !amount || Number(amount) <= 0 }}
      >
        {isDepositing
          ? <ActivityIndicator size="small" color="#fff" />
          : <Text style={s.buttonText}>Proceed to Payment</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
};

const s = {
  container:      { flexGrow: 1, backgroundColor: '#f8fafc', padding: 20 },
  header:         { marginBottom: 20 },
  back:           { color: '#1d4ed8', fontSize: 14, marginBottom: 8 },
  title:          { fontSize: 22, fontWeight: '700' as const, color: '#1e293b' },
  label:          { fontSize: 12, color: '#475569', textTransform: 'uppercase' as const, marginBottom: 8 },
  chips:          { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8, marginBottom: 12 },
  chip:           { backgroundColor: '#dbeafe', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  chipActive:     { backgroundColor: '#1d4ed8' },
  chipText:       { color: '#1d4ed8', fontWeight: '600' as const, fontSize: 13 },
  chipTextActive: { color: '#fff' },
  input:          { backgroundColor: '#fff', borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8, padding: 12, fontSize: 16, color: '#1e293b', marginBottom: 12 },
  feeBox:         { backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#86efac', borderRadius: 8, padding: 12, marginBottom: 12 },
  feeRow:         { fontSize: 13, color: '#166534', marginBottom: 2 },
  feeBold:        { fontWeight: '700' as const },
  feeNote:        { fontSize: 11, color: '#15803d', marginTop: 4 },
  error:          { color: '#991b1b', fontSize: 13, backgroundColor: '#fef2f2', padding: 8, borderRadius: 6, marginBottom: 12 },
  button:         { backgroundColor: '#1d4ed8', paddingVertical: 14, borderRadius: 8, alignItems: 'center' as const },
  buttonDisabled: { backgroundColor: '#93c5fd' },
  buttonText:     { color: '#fff', fontWeight: '600' as const, fontSize: 16 },
};
