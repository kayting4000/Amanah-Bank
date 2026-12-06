import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';

export const KYCScreen: React.FC = () => {
  const { user, refreshAuth } = useAuth();
  const navigation = useNavigation();
  const [status, setStatus] = useState<'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED'>('UNVERIFIED');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const updateStatus = async () => {
      try {
        const { getKycStatus } = (await import('../services/kyc.service')).default;
        const result = await getKycStatus(user!.user_id);
        setStatus(result.kyc_status);
        setSessionId(result.kyc_status === 'VERIFIED' ? user!.didit_session_id || null : null);
      } catch (err) {
        console.error('Failed to fetch KYC status');
      }
    };
    updateStatus();
  }, [user?.user_id]);

  const createSession = async () => {
    try {
      setIsVerifying(true);
      const { createVerificationSession } = (await import('../services/kyc.service')).default;
      const result = await createVerificationSession(user!.user_id);
      setSessionId(result.sessionId);
      setVerificationUrl(result.verificationUrl);
      setStatus('PENDING');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create KYC session');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleOpenVerification = async () => {
    if (!verificationUrl) return;
    await WebBrowser.openAuthSessionAsync(verificationUrl, 'ite152bank://deposit/success');
    refreshAuth();
    navigation.navigate('Home' as never);
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>KYC Verification</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.navigate('Home' as never)}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>Status: {status}</Text>
      </View>

      {status === 'UNVERIFIED' && !sessionId && (
        <TouchableOpacity style={styles.startButton} onPress={createSession}>
          <Text style={styles.startText}>Start KYC Verification</Text>
        </TouchableOpacity>
      )}

      {sessionId && verificationUrl && !isVerifying && (
        <TouchableOpacity style={styles.openWebViewButton} onPress={handleOpenVerification}>
          <Text style={styles.openWebViewText}>Open Verification Page</Text>
        </TouchableOpacity>
      )}

      {isVerifying && <ActivityIndicator size="large" style={styles.indicator} />}

      {status === 'REJECTED' && (
        <View style={styles.rejectedContainer}>
          <Text style={styles.rejectedText}>Your KYC verification was rejected.</Text>
          <TouchableOpacity style={styles.retryButton} onPress={createSession}>
            <Text style={styles.retryText}>Retry Verification</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
  },
  closeButton: {},
  closeText: {
    fontWeight: '500',
    fontSize: 14,
    color: '#3b82f6',
  },
  statusContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  statusText: {
    fontSize: 14,
    color: '#64748b',
  },
  startButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    margin: 16,
  },
  startText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
  openWebViewButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#3b82f6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    margin: 16,
  },
  openWebViewText: {
    color: '#3b82f6',
    fontWeight: '500',
    fontSize: 14,
  },
  indicator: {
    margin: 16,
  },
  rejectedContainer: {
    padding: 16,
    backgroundColor: '#fecaca',
    borderRadius: 8,
    margin: 16,
  },
  rejectedText: {
    fontSize: 14,
    color: '#dc2626',
    marginBottom: 8,
  },
  retryButton: {
    marginTop: 8,
  },
  retryText: {
    color: '#3b82f6',
  },
});
