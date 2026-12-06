import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

type TxType = 'ALL' | 'DEPOSIT_PAYMONGO' | 'P2P_TRANSFER' | 'WITHDRAWAL';

interface Transaction {
  transaction_id:   string;
  reference_number: string;
  transaction_type: string;
  amount:           string;
  status:           string;
  created_at:       string;
  entry_type:       'DEBIT' | 'CREDIT';
  sender_name:      string | null;
  receiver_name:    string | null;
}

export const TransactionsScreen: React.FC<{ navigation?: any }> = () => {
  const { account } = useAuth();
  const navigation  = useNavigation<any>();
  const [filter, setFilter]           = useState<TxType>('ALL');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [page, setPage]               = useState(1);

  const load = useCallback(async (p = 1) => {
    if (!account) return;
    setLoading(true);
    setError(null);
    try {
      const { default: api } = await import('../api/client');
      const params = new URLSearchParams({ page: String(p), limit: '20' });
      if (filter !== 'ALL') params.set('type', filter);
      const res = await api.get<{ transactions: Transaction[] }>(`/api/v1/accounts/transactions?${params}`);
      setTransactions(res.data.transactions ?? []);
      setPage(p);
    } catch {
      setError('Could not load transactions.');
    } finally {
      setLoading(false);
    }
  }, [account?.account_id, filter]);

  useEffect(() => { load(1); }, [load]);

  const filters: TxType[] = ['ALL', 'DEPOSIT_PAYMONGO', 'P2P_TRANSFER', 'WITHDRAWAL'];
  const filterLabels: Record<TxType, string> = {
    ALL: 'All', DEPOSIT_PAYMONGO: 'Deposits', P2P_TRANSFER: 'Transfers', WITHDRAWAL: 'Withdrawals',
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={s.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={s.title} accessibilityRole="header">Transaction History</Text>
      </View>

      {/* Filter chips — Item 15: button roles */}
      <View style={s.filterRow} accessibilityRole="toolbar" accessibilityLabel="Filter transactions">
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            style={[s.filterChip, filter === f && s.filterChipActive]}
            onPress={() => setFilter(f)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${filterLabels[f]}`}
            accessibilityState={{ selected: filter === f }}
          >
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>{filterLabels[f]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => load(1)} />}
        contentContainerStyle={s.list}
      >
        {error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
        {!loading && !error && transactions.length === 0 && (
          <Text style={s.empty}>No transactions found.</Text>
        )}
        {transactions.map(tx => {
          const isCredit = tx.entry_type === 'CREDIT';
          const sign     = isCredit ? '+' : '-';
          const party    = isCredit ? (tx.sender_name ?? 'External') : (tx.receiver_name ?? 'External');
          return (
            <View
              key={tx.transaction_id}
              style={s.item}
              accessible
              accessibilityLabel={`${party}, ${sign}₱${Number(tx.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}, ${tx.status}`}
            >
              <View style={s.itemLeft}>
                <Text style={s.party}>{party}</Text>
                <Text style={s.ref}>{tx.reference_number}</Text>
                <Text style={s.date}>{new Date(tx.created_at).toLocaleDateString('en-PH')}</Text>
              </View>
              <View style={s.itemRight}>
                {/* Item 14: #166534 on white = 7.2:1; #991b1b on white = 7.1:1 */}
                <Text style={[s.amount, isCredit ? s.credit : s.debit]}>
                  {sign}₱{Number(tx.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </Text>
                <View style={[s.badge, tx.status === 'COMPLETED' ? s.badgeOk : s.badgeFail]}>
                  <Text style={[s.badgeText, tx.status === 'COMPLETED' ? s.badgeTextOk : s.badgeTextFail]}>
                    {tx.status}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const s = {
  container:      { flex: 1, backgroundColor: '#f8fafc' },
  header:         { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  back:           { color: '#1d4ed8', fontSize: 14, marginBottom: 4 },
  title:          { fontSize: 20, fontWeight: '700' as const, color: '#1e293b' },
  filterRow:      { flexDirection: 'row' as const, padding: 12, gap: 8, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filterChip:     { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, backgroundColor: '#f1f5f9' },
  filterChipActive:{ backgroundColor: '#1d4ed8' },
  filterText:     { fontSize: 12, color: '#475569', fontWeight: '500' as const },
  filterTextActive:{ color: '#fff' },
  list:           { padding: 12, gap: 8 },
  error:          { color: '#991b1b', fontSize: 13, padding: 8 },
  empty:          { color: '#475569', fontSize: 13, textAlign: 'center' as const, marginTop: 40 },
  item:           { flexDirection: 'row' as const, justifyContent: 'space-between' as const, backgroundColor: '#fff', padding: 12, borderRadius: 8 },
  itemLeft:       { flex: 1 },
  itemRight:      { alignItems: 'flex-end' as const },
  party:          { fontSize: 13, fontWeight: '600' as const, color: '#1e293b' },
  ref:            { fontSize: 10, color: '#64748b', marginTop: 2 },
  date:           { fontSize: 10, color: '#64748b', marginTop: 1 },
  amount:         { fontSize: 14, fontWeight: '700' as const, marginBottom: 4 },
  credit:         { color: '#166534' },
  debit:          { color: '#991b1b' },
  badge:          { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  badgeOk:        { backgroundColor: '#dcfce7' },
  badgeFail:      { backgroundColor: '#fecaca' },
  badgeText:      { fontSize: 10, fontWeight: '600' as const, textTransform: 'uppercase' as const },
  badgeTextOk:    { color: '#166534' },
  badgeTextFail:  { color: '#991b1b' },
};
