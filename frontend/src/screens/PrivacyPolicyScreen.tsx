import React from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';

export const PrivacyPolicyScreen: React.FC<{ navigation?: any }> = ({ navigation }) => (
  <ScrollView contentContainerStyle={s.container}>
    <TouchableOpacity onPress={() => navigation?.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
      <Text style={s.back}>← Back</Text>
    </TouchableOpacity>

    <Text style={s.h1} accessibilityRole="header">Privacy Policy</Text>
    <Text style={s.meta}>Version 1.0 · Last Updated: January 1, 2025</Text>
    <Text style={s.meta}>Jurisdiction: Republic of the Philippines</Text>
    <Text style={s.meta}>Legal Basis: RA 10173 (Data Privacy Act of 2012), NPC Circular 2023-04, NPC Circular 2023-06</Text>

    <Text style={s.h2}>1. Personal Information Controller (PIC)</Text>
    <Text style={s.body}>[OWNER_INPUT_REQUIRED: Registered Business Name]{'\n'}[OWNER_INPUT_REQUIRED: Street, City, Province, ZIP, Philippines]{'\n'}Email: [OWNER_INPUT_REQUIRED: privacy@yourdomain.com]</Text>

    <Text style={s.h2}>2. Data Protection Officer (DPO)</Text>
    <Text style={s.body}>Name: [OWNER_INPUT_REQUIRED: DPO Full Name]{'\n'}Email: [OWNER_INPUT_REQUIRED: dpo@yourdomain.com]</Text>

    <Text style={s.h2}>3. Data We Collect</Text>
    <Text style={s.body}>Personal Information: Full name, email address, mobile phone number, date of birth (age verification only).{'\n\n'}Sensitive Personal Information: Government-issued ID and biometric data are collected and processed exclusively by our KYC partner Didit and are not stored on our servers.</Text>

    <Text style={s.h2}>4. Why We Collect Your Data</Text>
    <Text style={s.body}>• Contract: Account creation, fund transfers, deposits{'\n'}• Legal Obligation: AML/BSP reporting, BIR tax records{'\n'}• Consent: Marketing communications (opt-in only, separate checkbox){'\n'}• Legitimate Interest: Fraud prevention, security monitoring</Text>

    <Text style={s.h2}>5. How Long We Keep Your Data</Text>
    <Text style={s.body}>• Active account data: Duration of account + 10 years (BIR requirement){'\n'}• Transaction records: 10 years from transaction date (BIR RR 17-2013){'\n'}• Unverified accounts: 90 days from registration if KYC not completed{'\n'}• Marketing consent logs: 5 years{'\n'}• Application logs: 90 days rolling</Text>

    <Text style={s.h2}>6. Third-Party Processors</Text>
    <Text style={s.body}>• Didit — KYC identity verification (EU/Global) — DPA in place{'\n'}• PayMongo — Payment processing (Philippines) — DPA in place{'\n'}• Microsoft Azure — Cloud hosting & database (Southeast Asia) — DPA in place{'\n\n'}Cross-border transfers: KYC data processed by Didit (EU-based) under standard contractual clauses.</Text>

    <Text style={s.h2}>7. Automated Decision-Making</Text>
    <Text style={s.body}>KYC approval/rejection is performed by Didit's automated system. You may request human review by contacting our DPO.</Text>

    <Text style={s.h2}>8. Your Rights Under RA 10173</Text>
    <Text style={s.body}>• Right to be informed (this policy){'\n'}• Right to object to processing{'\n'}• Right to access your personal data{'\n'}• Right to rectification{'\n'}• Right to erasure or blocking (see Account Settings → Delete Account){'\n'}• Right to damages{'\n'}• Right to data portability{'\n'}• Right to lodge a complaint with the National Privacy Commission: complaints@privacy.gov.ph | www.privacy.gov.ph</Text>

    <Text style={s.h2}>9. Contact</Text>
    <Text style={s.body}>[OWNER_INPUT_REQUIRED: privacy@yourdomain.com]</Text>

    <View style={s.spacer} />
  </ScrollView>
);

const s = {
  container: { padding: 20, backgroundColor: '#fff' },
  back:       { color: '#3b82f6', fontSize: 14, marginBottom: 16 },
  h1:         { fontSize: 22, fontWeight: '700' as const, color: '#1e293b', marginBottom: 4 },
  h2:         { fontSize: 16, fontWeight: '600' as const, color: '#1e293b', marginTop: 20, marginBottom: 6 },
  meta:       { fontSize: 12, color: '#64748b', marginBottom: 2 },
  body:       { fontSize: 14, color: '#334155', lineHeight: 22 },
  spacer:     { height: 40 },
};
