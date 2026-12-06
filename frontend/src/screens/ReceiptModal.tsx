import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Button } from 'react-native';
import { useAuth } from '../hooks/useAuth';

export const ReceiptModal: React.FC = ({ visible, transaction, onClose }) => {
  const { user } = useAuth();

  if (!visible || !transaction) return null;

  const { reference_number, transaction_type, amount, status, created_at, sender_account_number, receiver_account_number } = transaction;

  return (
    <View style={styles.modalContainer}>
      <ScrollView style={styles.modalContent}>
        <View style={styles.receiptHeader}>
          <Text style={styles.receiptTitle}>Transaction Receipt</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.receiptSection}>
          <Text style={styles.receiptField}>Reference Number</Text>
          <Text style={styles.receiptValue}>{reference_number}</Text>
        </View>

        <View style={styles.receiptSection}>
          <Text style={styles.receiptField}>Transaction Type</Text>
          <Text style={styles.receiptValue}>{transaction_type}</Text>
        </View>

        <View style={styles.receiptSection}>
          <Text style={styles.receiptField}>Amount</Text>
          <Text style={styles.receiptValue}>{amount}</Text>
        </View>

        <View style={styles.receiptSection}>
          <Text style={styles.receiptField}>Status</Text>
          <Text style={styles.receiptStatus} style={{ color: status === 'COMPLETED' ? '#059669' : '#dc2626' }}>
            {status}
          </Text>
        </View>

        {sender_account_number && (
          <View style={styles.receiptSection}>
            <Text style={styles.receiptField}>Sender Account</Text>
            <Text style={styles.receiptValue}>{sender_account_number}</Text>
          </View>
        )}

        {receiver_account_number && (
          <View style={styles.receiptSection}>
            <Text style={styles.receiptField}>Receiver Account</Text>
            <Text style={styles.receiptValue}>{receiver_account_number}</Text>
          </View>
        )}

        <View style={styles.receiptSection}>
          <Text style={styles.receiptField}>Date</Text>
          <Text style={styles.receiptValue}>{created_at.toLocaleString()}</Text>
        </View>

        <Button title="Share Receipt" onPress={() => console.log('Share')} />
      </ScrollView>
    </View>
  );
};

const styles = {
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 350,
    padding: 24,
  },
  receiptHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 16,
    marginBottom: 16,
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
  },
  closeButton: {
    marginLeft: 'auto',
    fontSize: 20,
    color: '#64748b',
  },
  closeText: { fontWeight: 'bold' },
  receiptSection: { marginBottom: 12 },
  receiptField: {
    fontSize: 11,
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  receiptValue: {
    fontSize: 16,
    color: '#1e293b',
    marginTop: 2,
  },
  receiptStatus: { fontWeight: '500' },
};