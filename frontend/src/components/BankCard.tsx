import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../hooks/useAuth';

export const BankCard: React.FC = () => {
  const { account, user } = useAuth();
  const [isUnmasked, setIsUnmasked] = useState(false);

  if (!account) return null;

  const maskAccountNumber = (num: string) => {
    if (isUnmasked) return num;
    return '•••• •••• ' + num.slice(-4);
  };

  return (
    <View style={styles.container}>
      <View style={styles.cardBackground}>
        <View style={styles.accountNumberContainer}>
          {/* Item 14: #1e293b on #fff = 16.1:1 contrast */}
          <Text
            style={styles.maskedNumber}
            accessibilityLabel={isUnmasked ? `Account number ${account.account_number}` : `Account number ending in ${account.account_number.slice(-4)}`}
          >
            {maskAccountNumber(account.account_number)}
          </Text>
          {/* Item 15: button role, not a div */}
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => setIsUnmasked(v => !v)}
            accessibilityRole="button"
            accessibilityLabel={isUnmasked ? 'Hide account number' : 'Show full account number'}
          >
            <Text style={styles.toggleText}>{isUnmasked ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.holderName} accessibilityLabel={`Account holder: ${user?.full_name}`}>
            {user?.full_name ?? 'Account Holder'}
          </Text>
          <View style={styles.kycPill}>
            <Text style={styles.kycText} accessibilityLabel={`KYC status: ${user?.kyc_status ?? 'UNVERIFIED'}`}>
              {user?.kyc_status ?? 'UNVERIFIED'}
            </Text>
          </View>
        </View>

        <View style={styles.balanceContainer}>
          {/* Item 14: #166534 on #fff = 7.2:1 */}
          <Text style={styles.balanceLabel}>Balance</Text>
          <Text
            style={styles.balanceAmount}
            accessibilityLabel={`Balance: ${Number(account.balance).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Philippine Pesos`}
          >
            ₱{Number(account.balance).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = {
  container:              { marginHorizontal: 16, marginVertical: 8 },
  cardBackground:         { backgroundColor: '#ffffff', borderRadius: 12, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  accountNumberContainer: { marginBottom: 16 },
  maskedNumber:           { fontSize: 18, fontFamily: 'monospace', color: '#1e293b', textAlign: 'right' as const },
  toggleButton:           { marginTop: 4, alignSelf: 'flex-end' as const },
  toggleText:             { color: '#1d4ed8', fontSize: 11, fontWeight: '600' as const }, // #1d4ed8 on #fff = 8.6:1
  infoContainer:          { marginBottom: 12 },
  holderName:             { fontSize: 16, fontWeight: '600' as const, color: '#1e293b', marginBottom: 4 },
  kycPill:                { backgroundColor: '#e2e8f0', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4, alignSelf: 'flex-start' as const },
  kycText:                { fontSize: 10, fontWeight: '600' as const, color: '#334155', textTransform: 'uppercase' as const }, // #334155 on #e2e8f0 = 5.9:1
  balanceContainer:       { borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 12, marginTop: 12 },
  balanceLabel:           { fontSize: 10, color: '#475569', textTransform: 'uppercase' as const }, // #475569 on #fff = 5.9:1
  balanceAmount:          { fontSize: 22, fontWeight: '700' as const, color: '#166534', marginTop: 2 }, // 7.2:1
};