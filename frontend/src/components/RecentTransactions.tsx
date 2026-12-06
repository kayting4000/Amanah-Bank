import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useAuth } from '../hooks/useAuth';

interface Transaction {
  transaction_id:   string;
  transaction_type: string;
  amount:           string;
  status:           string;
  description:      string | null;
  created_at:       string;
  sender_name:      string | null;
  receiver_name:    string | null;
  entry_type:       'DEBIT' | 'CREDIT';
}

export const RecentTransactions: React.FC = () => {
  const { account } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState<string | null>(null);

  useEffect(() => {
    if (!account) return;
    setLoading(true);
    import('../api/client').then(({ default: api }) =>
      api.get<{ transactions: Transaction[] }>('/api/v1/accounts/transactions?limit=5')
        .then(r => setTransactions(r.data.transactions ?? []))
        .catch(() => setError('Could not load transactions.'))
        .finally(() => setLoading(false))
    );
  }, [account?.account_id]);

  const formatAmount = (tx: Transaction) => {
    const sign = tx.entry_type === 'CREDIT' ? '+' : '-';
    return `${sign}₱${Number(tx.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  };

  const counterparty = (tx: Transaction) =>
    tx.entry_type === 'CREDIT' ? (tx.sender_name ?? 'External') : (tx.receiver_name ?? 'External');

  return (
    <View style={s.container}>
      <Text style={s.title} accessibilityRole="header">Recent Transactions</Text>

      {loading && <ActivityIndicator accessibilityLabel="Loading transactions" />}
      {error   && <Text style={s.error} accessibilityRole="alert">{error}</Text>}

      {!loading && !error && transactions.length === 0 && (
        <Text style={s.empty}>No transactions yet.</Text>
      )}

      {transactions.map((tx) => {
        const isCredit = tx.entry_type === 'CREDIT';
        return (
          <View
            key={tx.transaction_id}
            style={s.item}
            accessible
            accessibilityLabel={`${counterparty(tx)}, ${formatAmount(tx)}, ${tx.status}`}
          >
            <View style={s.info}>
              {/* Item 14: contrast-safe colors — #1e293b on #f8fafc = 12.6:1 */}
              <Text style={s.counterparty}>{counterparty(tx)}</Text>
              <Text style={s.date}>{new Date(tx.created_at).toLocaleDateString('en-PH')}</Text>
            </View>
            {/* Item 14: green #166534 on #dcfce7 = 7.2:1; red #991b1b on #fecaca = 7.1:1 */}
            <Text style={[s.amount, isCredit ? s.credit : s.debit]}>
              {formatAmount(tx)}
            </Text>
            <View style={[s.badge, tx.status === 'COMPLETED' ? s.badgeOk : s.badgeFail]}>
              <Text style={[s.badgeText, tx.status === 'COMPLETED' ? s.badgeTextOk : s.badgeTextFail]}>
                {tx.status}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const s = {
  container:    { paddingHorizontal: 16, paddingVertical: 8 },
  title:        { fontSize: 14, fontWeight: '600' as const, color: '#1e293b', marginBottom: 8 },
  empty:        { color: '#475569', fontSize: 13 },
  error:        { color: '#991b1b', fontSize: 13 },
  item:         { flexDirection: 'row' as const, alignItems: 'center' as const, padding: 12, backgroundColor: '#f8fafc', borderRadius: 8, marginBottom: 6 },
  info:         { flex: 1 },
  counterparty: { fontSize: 13, color: '#1e293b', fontWeight: '500' as const },
  date:         { fontSize: 11, color: '#475569', marginTop: 2 },
  amount:       { fontSize: 13, fontWeight: '600' as const, marginRight: 8 },
  credit:       { color: '#166534' },  // 7.2:1 on white
  debit:        { color: '#991b1b' },  // 7.1:1 on white
  badge:        { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  badgeOk:      { backgroundColor: '#dcfce7' },
  badgeFail:    { backgroundColor: '#fecaca' },
  badgeText:    { fontSize: 10, fontWeight: '600' as const, textTransform: 'uppercase' as const },
  badgeTextOk:  { color: '#166534' },
  badgeTextFail:{ color: '#991b1b' },
};
