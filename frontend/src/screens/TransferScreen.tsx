import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

export const TransferScreen: React.FC = () => {
  const { user, account } = useAuth();
  const { navigate } = useNavigation();
  const [receiverAccountNumber, setReceiverAccountNumber] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState<string>('');
  const [isTransferring, setIsTransferring] = useState(false);

  const lookupReceiver = async (accountNumber: string) => {
    try {
      setError(null);
      const { default: api } = await import('../api/client');
      const response = await api.get(`/api/v1/accounts/lookup/${accountNumber}`);
      const recipient = response.data;
      setRecipientName(`${recipient.user?.full_name || ''} ${recipient.account?.account_number || ''}`.trim());
    } catch (err: any) {
      setError(err.message || 'Account not found');
      setRecipientName('');
    }
  };

  const handleTransfer = async () => {
    if (!receiverAccountNumber) { setError('Please enter recipient account number'); return; }
    if (!amount || Number(amount) <= 0) { setError('Please enter a valid amount'); return; }
    if (!recipientName) { setError('Receiver account not found'); return; }
    if (user?.kyc_status !== 'VERIFIED') { Alert.alert('KYC Required', 'Complete KYC before transferring.'); return; }
    try {
      setError(null);
      setIsTransferring(true);
      const { executeTransfer } = await import('../services/transaction.service').then(m => ({ executeTransfer: m.executeTransfer }));
      await executeTransfer(user!.user_id, { receiver_account_number: receiverAccountNumber, amount, description: note || undefined });
      Alert.alert('Transfer Successful', `₱${amount} sent to ${recipientName}`);
      setReceiverAccountNumber(''); setAmount(''); setNote(''); setRecipientName('');
      navigate('Home');
    } catch (err: any) { setError(err.message || 'Transfer failed.'); }
    finally {
      setIsTransferring(false);
    }
  };

  if (!user || !account) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Send Money</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigate('Home')}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
      {user.kyc_status !== 'VERIFIED' && (
        <View style={styles.kycGuard}>
          <Text style={styles.kycText}>KYC verification required to send money.</Text>
          <TouchableOpacity style={styles.kycButton} onPress={() => navigate('KYC')}>
            <Text style={styles.kycButtonText}>Complete KYC</Text>
          </TouchableOpacity>
        </View>
      )}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Transfer to</Text>
        <View style={styles.accountRow}>
          <TextInput placeholder="Enter 12-digit account number" value={receiverAccountNumber} onChangeText={setReceiverAccountNumber} keyboardType="number-pad" maxLength={12} style={styles.input} />
          <TouchableOpacity style={styles.lookupButton} onPress={() => lookupReceiver(receiverAccountNumber)}>
            <Text style={styles.lookupText}>Look Up</Text>
          </TouchableOpacity>
        </View>
        {recipientName && <View style={styles.recipientInfo}><Text style={styles.recipientName}>{recipientName}</Text></View>}
        <View style={styles.amountRow}><TextInput placeholder="Amount (PHP)" value={amount} onChangeText={setAmount} keyboardType="pad" style={styles.input} /></View>
        <View style={styles.noteRow}><TextInput placeholder="Note (optional)" value={note} onChangeText={setNote} multiline numberOfLines={2} style={styles.input} /></View>
        <TouchableOpacity style={styles.transferButton} onPress={handleTransfer} disabled={isTransferring}>
          <Text style={styles.transferButtonText}>Send Money</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = {
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 20, fontWeight: '600', color: '#1e293b' },
  closeButton: { marginLeft: 'auto', fontSize: 12, color: '#3b82f6' },
  closeText: { fontWeight: '500' },
  errorText: { color: '#dc2626', marginBottom: 12 },
  kycGuard: { backgroundColor: '#fef3c7', borderLeftColor: '#f59e0b', borderLeftWidth: 4, padding: 12, paddingVertical: 8, margin: 16, borderRadius: 6 },
  kycText: { color: '#92400e', fontWeight: '600' },
  kycButton: { marginTop: 4, backgroundColor: '#f59e0b', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4 },
  kycButtonText: { color: '#1a1a1a', fontWeight: '600', fontSize: 12 },
  formCard: { backgroundColor: '#fff', borderRadius: 12, padding: 24, margin: 16 },
  formTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 16 },
  accountRow: { marginBottom: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, fontSize: 16, color: '#1e293b', marginBottom: 8 },
  lookupButton: { marginTop: 4 },
  lookupText: { color: '#3b82f6', fontWeight: '500' },
  recipientInfo: { backgroundColor: '#f1f5f9', padding: 8, borderRadius: 6, marginBottom: 12 },
  recipientName: { fontSize: 14, color: '#1e293b' },
  amountRow: { marginBottom: 12 },
  noteRow: { marginBottom: 12 },
  transferButton: { backgroundColor: '#3b82f6', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  transferButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
};

export default TransferScreen;