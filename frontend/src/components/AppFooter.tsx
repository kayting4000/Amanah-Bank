import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface Props {
  navigation?: any;
}

/**
 * AppFooter — required by RA 11967 (Internet Transactions Act) and RA 10173.
 * Must appear on all main screens.
 */
export const AppFooter: React.FC<Props> = ({ navigation }) => (
  <View style={styles.footer} accessibilityRole="complementary" accessibilityLabel="App footer with legal links">
    <Text style={styles.bizName}>[OWNER_INPUT_REQUIRED: Business Name] · [OWNER_INPUT_REQUIRED: City], Philippines</Text>
    <View style={styles.links}>
      <TouchableOpacity onPress={() => navigation?.navigate('PrivacyPolicy')} accessibilityRole="link" accessibilityLabel="Privacy Policy">
        <Text style={styles.link}>Privacy Policy</Text>
      </TouchableOpacity>
      <Text style={styles.sep}>·</Text>
      <TouchableOpacity onPress={() => navigation?.navigate('Terms')} accessibilityRole="link" accessibilityLabel="Terms of Service">
        <Text style={styles.link}>Terms</Text>
      </TouchableOpacity>
      <Text style={styles.sep}>·</Text>
      <TouchableOpacity onPress={() => navigation?.navigate('RefundPolicy')} accessibilityRole="link" accessibilityLabel="Refund Policy">
        <Text style={styles.link}>Refunds</Text>
      </TouchableOpacity>
      <Text style={styles.sep}>·</Text>
      <TouchableOpacity onPress={() => navigation?.navigate('CookiePolicy')} accessibilityRole="link" accessibilityLabel="Cookie Policy">
        <Text style={styles.link}>Cookies</Text>
      </TouchableOpacity>
      <Text style={styles.sep}>·</Text>
      <TouchableOpacity onPress={() => navigation?.navigate('Contact')} accessibilityRole="link" accessibilityLabel="Contact and business information">
        <Text style={styles.link}>Contact</Text>
      </TouchableOpacity>
      <Text style={styles.sep}>·</Text>
      <TouchableOpacity onPress={() => navigation?.navigate('DeleteAccount')} accessibilityRole="link" accessibilityLabel="Delete account">
        <Text style={styles.link}>Delete Account</Text>
      </TouchableOpacity>
    </View>
    <Text style={styles.dpo}>DPO: [OWNER_INPUT_REQUIRED: dpo@yourdomain.com]</Text>
  </View>
);

const styles = {
  footer:   { paddingVertical: 16, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: '#e2e8f0', backgroundColor: '#f8fafc', marginTop: 8 },
  bizName:  { fontSize: 11, color: '#94a3b8', textAlign: 'center' as const, marginBottom: 8 },
  links:    { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center' as const, gap: 4 },
  link:     { fontSize: 11, color: '#3b82f6', textDecorationLine: 'underline' as const },
  sep:      { fontSize: 11, color: '#cbd5e1' },
  dpo:      { fontSize: 10, color: '#94a3b8', textAlign: 'center' as const, marginTop: 8 },
};
