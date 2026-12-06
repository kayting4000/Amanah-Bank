import React from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';

const s = {
  container: { padding: 20, backgroundColor: '#fff' },
  back:       { color: '#3b82f6', fontSize: 14, marginBottom: 16 },
  h1:         { fontSize: 22, fontWeight: '700' as const, color: '#1e293b', marginBottom: 4 },
  h2:         { fontSize: 16, fontWeight: '600' as const, color: '#1e293b', marginTop: 20, marginBottom: 6 },
  meta:       { fontSize: 12, color: '#64748b', marginBottom: 2 },
  body:       { fontSize: 14, color: '#334155', lineHeight: 22 },
  spacer:     { height: 40 },
  tag:        { fontSize: 11, color: '#dc2626', backgroundColor: '#fef2f2', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start' as const, marginBottom: 8 },
};

// ── Item 2: Terms of Service ──────────────────────────────────
export const TermsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => (
  <ScrollView contentContainerStyle={s.container}>
    <TouchableOpacity onPress={() => navigation?.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
      <Text style={s.back}>← Back</Text>
    </TouchableOpacity>
    <Text style={s.h1} accessibilityRole="header">Terms of Service</Text>
    <Text style={s.meta}>Version 1.0 · Last Updated: January 1, 2025</Text>
    <Text style={s.meta}>Governing Law: Republic of the Philippines</Text>

    <Text style={s.h2}>1. Eligibility</Text>
    <Text style={s.body}>You must be at least 18 years old and a Filipino citizen or resident. You must complete KYC verification to perform financial transactions.</Text>

    <Text style={s.h2}>2. Scope of Service</Text>
    <Text style={s.body}>Amanah Bank provides digital banking services including savings/checking accounts, peer-to-peer (P2P) transfers, and PayMongo-powered cash deposits in Philippine Pesos (₱ / PHP).</Text>

    <Text style={s.h2}>3. Pricing & Fees</Text>
    <Text style={s.body}>• Currency: Philippine Peso (₱ / PHP){'\n'}• P2P Transfers: ₱0.00 (free){'\n'}• Cash Deposits: Subject to PayMongo payment method fees, displayed before payment confirmation{'\n'}• VAT: Inclusive where applicable{'\n\n'}All fees are disclosed before you confirm any transaction. There are no hidden charges.</Text>

    <Text style={s.h2}>4. Intellectual Property</Text>
    <Text style={s.body}>All content, trademarks, and software are owned by [OWNER_INPUT_REQUIRED: Business Name] and protected under RA 8293 (Intellectual Property Code of the Philippines). Unauthorized reproduction is prohibited.</Text>

    <Text style={s.h2}>5. Prohibited Conduct</Text>
    <Text style={s.body}>• Money laundering or financing of terrorism{'\n'}• Unauthorized access or hacking{'\n'}• Creating accounts for third parties without authorization{'\n'}• Providing false KYC information</Text>

    <Text style={s.h2}>6. Limitation of Liability</Text>
    <Text style={s.body}>Nothing in these Terms waives your non-waivable rights under RA 7394 (Consumer Act of the Philippines) or RA 11967 (Internet Transactions Act of 2023).</Text>

    <Text style={s.h2}>7. Termination</Text>
    <Text style={s.body}>We may suspend accounts for violations. You may close your account at any time via Account Settings → Delete Account.</Text>

    <Text style={s.h2}>8. Governing Law & Dispute Resolution</Text>
    <Text style={s.body}>These Terms are governed by the laws of the Republic of the Philippines. Disputes shall be resolved by the courts of [OWNER_INPUT_REQUIRED: City/Province], Philippines. For consumer complaints: www.dti.gov.ph/konsumer/</Text>

    <Text style={s.h2}>9. Contact</Text>
    <Text style={s.body}>[OWNER_INPUT_REQUIRED: support@yourdomain.com]</Text>
    <View style={s.spacer} />
  </ScrollView>
);

// ── Item 3: Refund Policy ─────────────────────────────────────
export const RefundPolicyScreen: React.FC<{ navigation?: any }> = ({ navigation }) => (
  <ScrollView contentContainerStyle={s.container}>
    <TouchableOpacity onPress={() => navigation?.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
      <Text style={s.back}>← Back</Text>
    </TouchableOpacity>
    <Text style={s.h1} accessibilityRole="header">Refund Policy</Text>
    <Text style={s.meta}>Version 1.0 · Last Updated: January 1, 2025</Text>
    <Text style={s.meta}>Legal Basis: RA 7394 (Consumer Act), RA 11967 Sec. 20</Text>

    <Text style={s.tag}>No "No Return, No Exchange" policy — RA 7394 applies</Text>

    <Text style={s.h2}>Unauthorized Transactions</Text>
    <Text style={s.body}>Eligibility: Transactions you did not authorize.{'\n'}Filing window: Within 15 calendar days of the transaction date.{'\n'}Process: Email [OWNER_INPUT_REQUIRED: support@yourdomain.com] with your transaction reference number.{'\n'}Resolution: Investigation within 10 business days; refund within 5 business days of resolution.</Text>

    <Text style={s.h2}>Failed Deposits</Text>
    <Text style={s.body}>Eligibility: PayMongo checkout completed but balance not credited after 24 hours.{'\n'}Filing window: Within 7 calendar days.{'\n'}Resolution: Credited within 3 business days.</Text>

    <Text style={s.h2}>Erroneous Transfers</Text>
    <Text style={s.body}>P2P transfers are irreversible once completed. Contact support immediately for assistance in recovering funds from the recipient. We will facilitate communication but cannot guarantee recovery.</Text>

    <Text style={s.h2}>Refund Timelines by Channel</Text>
    <Text style={s.body}>• GCash / Maya: 5–14 business days{'\n'}• Credit card: 7–14 business days (subject to issuing bank){'\n'}• Debit card: 5–10 business days</Text>

    <Text style={s.h2}>How to File a Refund Request</Text>
    <Text style={s.body}>Email [OWNER_INPUT_REQUIRED: support@yourdomain.com] with subject: "Refund Request — [Reference Number]"</Text>
    <View style={s.spacer} />
  </ScrollView>
);

// ── Item 4: Cookie / Storage Policy ──────────────────────────
export const CookiePolicyScreen: React.FC<{ navigation?: any }> = ({ navigation }) => (
  <ScrollView contentContainerStyle={s.container}>
    <TouchableOpacity onPress={() => navigation?.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
      <Text style={s.back}>← Back</Text>
    </TouchableOpacity>
    <Text style={s.h1} accessibilityRole="header">Cookie & Storage Policy</Text>
    <Text style={s.meta}>Version 1.0 · Last Updated: January 1, 2025</Text>
    <Text style={s.meta}>Legal Basis: RA 10173 & NPC Circular 2023-04</Text>

    <Text style={s.body}>This is a mobile application. Traditional browser cookies are not used. The following storage mechanisms are employed:</Text>

    <Text style={s.h2}>Strictly Necessary Storage</Text>
    <Text style={s.body}>Key: ite152-auth-storage{'\n'}Provider: 1st party{'\n'}Purpose: Stores encrypted authentication tokens for session persistence{'\n'}Storage: expo-secure-store (iOS Keychain / Android Keystore){'\n'}Expiry: Cleared on logout or after 7 days</Text>

    <Text style={s.h2}>Preferences Storage</Text>
    <Text style={s.body}>Key: user_preferences{'\n'}Provider: 1st party{'\n'}Purpose: UI preferences (theme, language){'\n'}Storage: AsyncStorage{'\n'}Expiry: Until account deletion or manual clear</Text>

    <Text style={s.h2}>Third-Party SDKs</Text>
    <Text style={s.body}>• Didit KYC SDK — session state during verification (Strictly Necessary, cleared after session){'\n'}• PayMongo Checkout — payment session in WebView (Strictly Necessary, cleared after checkout)</Text>

    <Text style={s.h2}>No Analytics or Marketing Trackers</Text>
    <Text style={s.body}>We do not use Google Analytics, Meta Pixel, TikTok Pixel, Hotjar, or any advertising SDKs.</Text>

    <Text style={s.h2}>How to Revoke</Text>
    <Text style={s.body}>Log out of the app to clear session tokens. Uninstall the app to clear all local storage. To withdraw marketing consent, go to Account Settings → Notifications, or use the unsubscribe link in any marketing email.</Text>
    <View style={s.spacer} />
  </ScrollView>
);

// ── Item 16: Contact / About ──────────────────────────────────
export const ContactScreen: React.FC<{ navigation?: any }> = ({ navigation }) => (
  <ScrollView contentContainerStyle={s.container}>
    <TouchableOpacity onPress={() => navigation?.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
      <Text style={s.back}>← Back</Text>
    </TouchableOpacity>
    <Text style={s.h1} accessibilityRole="header">Contact & Business Information</Text>
    <Text style={s.meta}>As required by RA 11967 (Internet Transactions Act of 2023)</Text>

    <Text style={s.h2}>Registered Business</Text>
    <Text style={s.body}>Business / Trade Name: [OWNER_INPUT_REQUIRED: DTI/SEC Registered Name]{'\n'}Physical Address: [OWNER_INPUT_REQUIRED: Street, City, Province, ZIP, Philippines]{'\n'}DTI Business Name Reg. No.: [OWNER_INPUT_REQUIRED: DTI Registration Number]{'\n'}SEC Registration No.: [OWNER_INPUT_REQUIRED: SEC Registration Number (if corporation)]{'\n'}BIR TIN: [OWNER_INPUT_REQUIRED: BIR Tax Identification Number]</Text>

    <Text style={s.h2}>Customer Support</Text>
    <Text style={s.body}>Email: [OWNER_INPUT_REQUIRED: support@yourdomain.com]{'\n'}Phone: [OWNER_INPUT_REQUIRED: +63 XX XXXX XXXX]{'\n'}Support Hours: Monday–Friday, 9:00 AM – 6:00 PM PHT</Text>

    <Text style={s.h2}>Data Protection Officer (DPO)</Text>
    <Text style={s.body}>Name: [OWNER_INPUT_REQUIRED: DPO Full Name]{'\n'}Email: [OWNER_INPUT_REQUIRED: dpo@yourdomain.com]</Text>

    <Text style={s.h2}>Regulatory Complaints</Text>
    <Text style={s.body}>National Privacy Commission: complaints@privacy.gov.ph | www.privacy.gov.ph{'\n'}DTI Consumer Protection: www.dti.gov.ph/konsumer/</Text>
    <View style={s.spacer} />
  </ScrollView>
);

// ── Item 20: Delete Account Screen ───────────────────────────
export const DeleteAccountScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [password, setPassword] = React.useState('');
  const [email, setEmail]       = React.useState('');
  const [isAuth, setIsAuth]     = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError]       = React.useState<string | null>(null);

  const handleWebRequest = async () => {
    setError(null);
    if (!email) { setError('Please enter your email address.'); return; }
    try {
      const { default: api } = await import('../api/client');
      await api.post('/api/v1/legal/delete-account', { email });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Request failed.');
    }
  };

  const handleInAppDelete = async () => {
    setError(null);
    if (!password) { setError('Please enter your password to confirm.'); return; }
    try {
      const { default: api } = await import('../api/client');
      await api.delete('/api/v1/legal/my-account', { data: { password } });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Deletion failed.');
    }
  };

  if (submitted) {
    return (
      <ScrollView contentContainerStyle={s.container}>
        <Text style={s.h1} accessibilityRole="header">Request Received</Text>
        <Text style={s.body}>Your account deletion request has been received. We will process it within 30 days and send a confirmation. Financial records required by Philippine tax law (BIR) will be retained for 10 years as required by law.</Text>
        <TouchableOpacity onPress={() => navigation?.navigate('Login')} accessibilityRole="button">
          <Text style={{ color: '#3b82f6', marginTop: 16 }}>Return to Login</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.container}>
      <TouchableOpacity onPress={() => navigation?.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
        <Text style={s.back}>← Back</Text>
      </TouchableOpacity>
      <Text style={s.h1} accessibilityRole="header">Delete Account & Data</Text>
      <Text style={s.body}>This will permanently anonymize your personal data. Financial transaction records are retained for 10 years as required by Philippine tax law (BIR RR 17-2013).</Text>

      {isAuth ? (
        <>
          <Text style={s.h2}>Confirm with your password</Text>
          <TextInput
            placeholder="Current password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, marginBottom: 12 }}
            accessibilityLabel="Current password"
          />
          {error && <Text style={{ color: '#dc2626', marginBottom: 8 }} accessibilityRole="alert">{error}</Text>}
          <TouchableOpacity
            onPress={handleInAppDelete}
            style={{ backgroundColor: '#dc2626', padding: 14, borderRadius: 8, alignItems: 'center' as const }}
            accessibilityRole="button"
            accessibilityLabel="Permanently delete my account"
          >
            <Text style={{ color: '#fff', fontWeight: '600' as const }}>Permanently Delete My Account</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={s.h2}>Not logged in? Submit a web request</Text>
          <TextInput
            placeholder="Your email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, marginBottom: 12 }}
            accessibilityLabel="Email address for deletion request"
          />
          {error && <Text style={{ color: '#dc2626', marginBottom: 8 }} accessibilityRole="alert">{error}</Text>}
          <TouchableOpacity
            onPress={handleWebRequest}
            style={{ backgroundColor: '#dc2626', padding: 14, borderRadius: 8, alignItems: 'center' as const }}
            accessibilityRole="button"
            accessibilityLabel="Submit deletion request"
          >
            <Text style={{ color: '#fff', fontWeight: '600' as const }}>Submit Deletion Request</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsAuth(true)} style={{ marginTop: 12, alignItems: 'center' as const }}>
            <Text style={{ color: '#3b82f6' }}>I have my login credentials — delete immediately</Text>
          </TouchableOpacity>
        </>
      )}
      <View style={s.spacer} />
    </ScrollView>
  );
};
