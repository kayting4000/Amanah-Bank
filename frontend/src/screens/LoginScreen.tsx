import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../hooks/useAuth';

export const LoginScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { login, isLoading } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Item 15: skip link as first focusable element */}
      <TouchableOpacity
        style={styles.skipLink}
        accessibilityRole="link"
        accessibilityLabel="Skip to main content"
        onPress={() => {}}
      >
        <Text style={styles.skipLinkText}>Skip to main content</Text>
      </TouchableOpacity>

      <Text style={styles.logoText} accessibilityRole="header">Amanah Bank</Text>
      <Text style={styles.subtitle}>Sign in to your account</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
        accessibilityLabel="Email address"
        textContentType="emailAddress"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        accessibilityLabel="Password"
        textContentType="password"
      />

      {error && (
        <Text style={styles.errorText} accessibilityRole="alert">{error}</Text>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={isLoading}
        accessibilityRole="button"
        accessibilityLabel="Log in"
        accessibilityState={{ disabled: isLoading }}
      >
        {isLoading
          ? <ActivityIndicator size="small" color="#fff" />
          : <Text style={styles.buttonText}>Log In</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation?.navigate('Register')}
        style={styles.registerLink}
        accessibilityRole="button"
        accessibilityLabel="Create a new account"
      >
        <Text style={styles.registerLinkText}>
          Don't have an account? <Text style={styles.link}>Create one</Text>
        </Text>
      </TouchableOpacity>

      {/* Item 16: legal footer links */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          <Text style={styles.link} onPress={() => navigation?.navigate('PrivacyPolicy')}>Privacy Policy</Text>
          {'  ·  '}
          <Text style={styles.link} onPress={() => navigation?.navigate('Terms')}>Terms</Text>
          {'  ·  '}
          <Text style={styles.link} onPress={() => navigation?.navigate('Contact')}>Contact</Text>
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = {
  container:       { flexGrow: 1, backgroundColor: '#f8fafc', padding: 24, justifyContent: 'center' as const },
  skipLink:        { position: 'absolute' as const, top: -100, left: 0 },
  skipLinkText:    { fontSize: 1, color: 'transparent' },
  logoText:        { fontSize: 28, fontWeight: '700' as const, color: '#1e293b', textAlign: 'center' as const, marginBottom: 4 },
  subtitle:        { fontSize: 14, color: '#475569', textAlign: 'center' as const, marginBottom: 24 },
  input:           { backgroundColor: '#fff', borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8, padding: 12, fontSize: 16, color: '#1e293b', marginBottom: 12 },
  errorText:       { color: '#991b1b', fontSize: 13, marginBottom: 12, backgroundColor: '#fef2f2', padding: 8, borderRadius: 6 },
  button:          { backgroundColor: '#1d4ed8', paddingVertical: 14, borderRadius: 8, alignItems: 'center' as const },
  buttonText:      { color: '#fff', fontWeight: '600' as const, fontSize: 16 },
  registerLink:    { marginTop: 16, alignItems: 'center' as const },
  registerLinkText:{ color: '#475569', fontSize: 14 },
  link:            { color: '#1d4ed8', textDecorationLine: 'underline' as const },
  footer:          { marginTop: 32, alignItems: 'center' as const },
  footerText:      { fontSize: 12, color: '#94a3b8' },
};
