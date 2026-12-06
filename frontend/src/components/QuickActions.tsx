import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

export const QuickActions: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container} accessibilityRole="toolbar" accessibilityLabel="Quick actions">
      {/* Item 15: TouchableOpacity with accessibilityRole="button" and accessibilityLabel */}
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('Deposit')}
        accessibilityRole="button"
        accessibilityLabel="Cash In — deposit money"
      >
        <Text style={styles.actionText}>Cash In</Text>
      </TouchableOpacity>

      {user?.kyc_status === 'VERIFIED' && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Transfer')}
          accessibilityRole="button"
          accessibilityLabel="Send Money — peer to peer transfer"
        >
          <Text style={styles.actionText}>Send Money</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('QR')}
        accessibilityRole="button"
        accessibilityLabel="My QR code"
      >
        <Text style={styles.actionText}>My QR</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('Transactions')}
        accessibilityRole="button"
        accessibilityLabel="Transaction history"
      >
        <Text style={styles.actionText}>History</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = {
  container:    { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'space-around' as const, paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  actionButton: { backgroundColor: '#f1f5f9', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, minWidth: 80, alignItems: 'center' as const },
  // Item 14: #1e293b on #f1f5f9 = 14.5:1
  actionText:   { color: '#1e293b', fontWeight: '600' as const, fontSize: 13 },
};