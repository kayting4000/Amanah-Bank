import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator, Switch,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';

export const RegisterScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { register, isLoading } = useAuth();
  const [fullName, setFullName]         = useState('');
  const [email, setEmail]               = useState('');
  const [phoneNumber, setPhoneNumber]   = useState('');
  const [password, setPassword]         = useState('');
  const [dateOfBirth, setDateOfBirth]   = useState(''); // YYYY-MM-DD
  // Item 6: Unbundled, unchecked-by-default consent
  const [termsAccepted, setTermsAccepted]     = useState(false);
  const [marketingOptIn, setMarketingOptIn]   = useState(false);
  const [error, setError]               = useState<string | null>(null);

  // Item 17: Client-side age gate (server also validates)
  const isAgeValid = (): boolean => {
    if (!dateOfBirth) return false;
    const dob = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear() -
      (today < new Date(today.getFullYear(), dob.getMonth(), dob.getDate()) ? 1 : 0);
    return age >= 18;
  };

  const handleRegister = async () => {
    setError(null);
    if (!termsAccepted) {
      setError('You must accept the Terms of Service and Privacy Policy to continue.');
      return;
    }
    if (!isAgeValid()) {
      setError('You must be at least 18 years old to register.');
      return;
    }
    try {
      await register(email, phoneNumber, password, fullName, dateOfBirth, marketingOptIn);
      Alert.alert('Account Created', 'Welcome! Please complete KYC to unlock transfers.');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logoText} accessibilityRole="header">Amanah Bank</Text>
      <Text style={styles.subtitle}>Create your account</Text>

      <TextInput
        placeholder="Full Name"
        value={fullName}
        onChangeText={setFullName}
        style={styles.input}
        accessibilityLabel="Full Name"
      />
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
        accessibilityLabel="Email address"
      />
      <TextInput
        placeholder="Phone Number (e.g. +639171234567)"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
        style={styles.input}
        accessibilityLabel="Phone number"
      />
      <TextInput
        placeholder="Password (min. 8 characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        accessibilityLabel="Password"
      />
      {/* Item 17: Date of birth for age verification */}
      <TextInput
        placeholder="Date of Birth (YYYY-MM-DD)"
        value={dateOfBirth}
        onChangeText={setDateOfBirth}
        style={styles.input}
        accessibilityLabel="Date of birth in format YYYY-MM-DD"
        maxLength={10}
      />
      {dateOfBirth.length === 10 && !isAgeValid() && (
        <Text style={styles.ageError} accessibilityRole="alert">
          You must be at least 18 years old to register.
        </Text>
      )}

      {/* Item 6: Mandatory legal consent — NOT pre-ticked */}
      <View style={styles.consentRow} accessibilityRole="checkbox">
        <Switch
          value={termsAccepted}
          onValueChange={setTermsAccepted}
          accessibilityLabel="Accept Terms of Service and Privacy Policy"
          trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
        />
        <Text style={styles.consentText}>
          I have read and agree to the{' '}
          <Text style={styles.link} onPress={() => navigation?.navigate('Terms')}>
            Terms of Service
          </Text>
          {' '}and{' '}
          <Text style={styles.link} onPress={() => navigation?.navigate('PrivacyPolicy')}>
            Privacy Policy
          </Text>
          {' '}(required)
        </Text>
      </View>

      {/* Item 6: Optional marketing consent — separate, NOT bundled */}
      <View style={styles.consentRow} accessibilityRole="checkbox">
        <Switch
          value={marketingOptIn}
          onValueChange={setMarketingOptIn}
          accessibilityLabel="Opt in to marketing communications (optional)"
          trackColor={{ false: '#cbd5e1', true: '#3b82f6' }}
        />
        <Text style={styles.consentText}>
          I agree to receive promotional emails and app notifications (optional — you can unsubscribe anytime)
        </Text>
      </View>

      {error && (
        <Text style={styles.errorText} accessibilityRole="alert">{error}</Text>
      )}

      <TouchableOpacity
        style={[styles.button, (!termsAccepted || !isAgeValid()) && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={isLoading || !termsAccepted || !isAgeValid()}
        accessibilityRole="button"
        accessibilityLabel="Create account"
        accessibilityState={{ disabled: isLoading || !termsAccepted || !isAgeValid() }}
      >
        {isLoading
          ? <ActivityIndicator size="small" color="#fff" />
          : <Text style={styles.buttonText}>Create Account</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation?.navigate('Login')}
        accessibilityRole="button"
        style={styles.loginLink}
      >
        <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.link}>Log in</Text></Text>
      </TouchableOpacity>

      {/* Item 16: Footer legal links */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          <Text style={styles.link} onPress={() => navigation?.navigate('PrivacyPolicy')}>Privacy Policy</Text>
          {'  ·  '}
          <Text style={styles.link} onPress={() => navigation?.navigate('Terms')}>Terms</Text>
          {'  ·  '}
          <Text style={styles.link} onPress={() => navigation?.navigate('CookiePolicy')}>Cookie Policy</Text>
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = {
  container:      { flexGrow: 1, backgroundColor: '#f8fafc', padding: 24, justifyContent: 'center' as const },
  logoText:       { fontSize: 28, fontWeight: '700' as const, color: '#1e293b', textAlign: 'center' as const, marginBottom: 4 },
  subtitle:       { fontSize: 14, color: '#64748b', textAlign: 'center' as const, marginBottom: 24 },
  input:          { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, fontSize: 16, color: '#1e293b', marginBottom: 12 },
  ageError:       { color: '#dc2626', fontSize: 12, marginBottom: 8 },
  consentRow:     { flexDirection: 'row' as const, alignItems: 'flex-start' as const, marginBottom: 12, gap: 10 },
  consentText:    { flex: 1, fontSize: 13, color: '#475569', lineHeight: 20 },
  link:           { color: '#3b82f6', textDecorationLine: 'underline' as const },
  errorText:      { color: '#dc2626', fontSize: 13, marginBottom: 12, backgroundColor: '#fef2f2', padding: 8, borderRadius: 6 },
  button:         { backgroundColor: '#3b82f6', paddingVertical: 14, borderRadius: 8, alignItems: 'center' as const, marginTop: 8 },
  buttonDisabled: { backgroundColor: '#93c5fd' },
  buttonText:     { color: '#fff', fontWeight: '600' as const, fontSize: 16 },
  loginLink:      { marginTop: 16, alignItems: 'center' as const },
  loginLinkText:  { color: '#64748b', fontSize: 14 },
  footer:         { marginTop: 24, alignItems: 'center' as const },
  footerText:     { fontSize: 12, color: '#94a3b8' },
};
