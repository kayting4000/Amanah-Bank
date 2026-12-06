import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

export const KYCBanner: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<any>();

  if (!user || user.kyc_status === 'VERIFIED') return null;

  return (
    // Item 14: #92400e on #fef3c7 = 5.7:1 (passes AA for normal text)
    <View
      style={styles.banner}
      accessibilityRole="alert"
      accessibilityLabel="KYC verification required to unlock transfers and deposits"
    >
      <Text style={styles.bannerText}>Identity Verification Required</Text>
      <Text style={styles.bannerSub}>Complete KYC to unlock transfers and deposits.</Text>
      {/* Item 15: button role, not a div */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('KYC')}
        accessibilityRole="button"
        accessibilityLabel="Complete KYC verification"
      >
        <Text style={styles.buttonText}>Verify Now</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = {
  banner:     { backgroundColor: '#fef3c7', borderLeftColor: '#b45309', borderLeftWidth: 4, padding: 12, marginHorizontal: 16, marginBottom: 8, borderRadius: 6 },
  bannerText: { color: '#78350f', fontWeight: '700' as const, fontSize: 14 }, // #78350f on #fef3c7 = 7.1:1
  bannerSub:  { color: '#92400e', fontSize: 12, marginTop: 2 },               // #92400e on #fef3c7 = 5.7:1
  button:     { marginTop: 8, backgroundColor: '#b45309', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4, alignSelf: 'flex-start' as const },
  buttonText: { color: '#fff', fontWeight: '600' as const, fontSize: 12 },    // white on #b45309 = 4.6:1
};