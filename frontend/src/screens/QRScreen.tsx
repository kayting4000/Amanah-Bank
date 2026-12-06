import React from 'react';
import { View, Text, TouchableOpacity, Share } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

export const QRScreen: React.FC<{ navigation?: any }> = () => {
  const { user, account } = useAuth();
  const navigation = useNavigation<any>();

  if (!account) return null;

  const handleShare = async () => {
    await Share.share({
      message: `Send money to ${user?.full_name ?? 'me'} — Account: ${account.account_number}`,
    });
  };

  return (
    <View style={s.container}>
      <TouchableOpacity
        onPress={() => navigation.navigate('Home')}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={s.back}
      >
        <Text style={s.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={s.title} accessibilityRole="header">My QR Code</Text>
      <Text style={s.subtitle}>Others can scan this to send you money</Text>

      {/* Item 13: QR code is informative — provide accessible label */}
      <View
        style={s.qrWrapper}
        accessible
        accessibilityLabel={`QR code for account number ${account.account_number} belonging to ${user?.full_name ?? 'account holder'}`}
        accessibilityRole="image"
      >
        <QRCode
          value={account.account_number}
          size={200}
          bgColor="#fff"
          fgColor="#1e293b"
        />
      </View>

      <Text style={s.name}>{user?.full_name ?? 'Account Holder'}</Text>
      {/* Item 14: #475569 on #f8fafc = 5.9:1 */}
      <Text style={s.acctNum} accessibilityLabel={`Account number: ${account.account_number}`}>
        {account.account_number.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3')}
      </Text>

      <TouchableOpacity
        style={s.shareBtn}
        onPress={handleShare}
        accessibilityRole="button"
        accessibilityLabel="Share my account number"
      >
        <Text style={s.shareBtnText}>Share Account Number</Text>
      </TouchableOpacity>
    </View>
  );
};

const s = {
  container:  { flex: 1, backgroundColor: '#f8fafc', padding: 20, alignItems: 'center' as const },
  back:       { alignSelf: 'flex-start' as const, marginBottom: 16 },
  backText:   { color: '#1d4ed8', fontSize: 14 },
  title:      { fontSize: 22, fontWeight: '700' as const, color: '#1e293b', marginBottom: 4 },
  subtitle:   { fontSize: 13, color: '#475569', marginBottom: 24 },
  qrWrapper:  { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  name:       { fontSize: 16, fontWeight: '600' as const, color: '#1e293b', marginBottom: 4 },
  acctNum:    { fontSize: 14, color: '#475569', marginBottom: 24, letterSpacing: 2 },
  shareBtn:   { backgroundColor: '#1d4ed8', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  shareBtnText:{ color: '#fff', fontWeight: '600' as const, fontSize: 15 },
};
