import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../store/auth.store';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { KYCScreen } from '../screens/KYCScreen';
import { DepositScreen } from '../screens/DepositScreen';
import { TransferScreen } from '../screens/TransferScreen';
import { QRScreen } from '../screens/QRScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { ReceiptModal } from '../screens/ReceiptModal';

const AppNavigator: React.FC = () => {
  const { user, isLoading } = useAuthStore();

  // Wait for auth state to load
  if (isLoading) {
    return null; // Show splash screen
  }

  // If no user, show auth screens
  if (!user) {
    return (
      <NavigationContainer>
        <LoginScreen />
      </NavigationContainer>
    );
  }

  // User is authenticated, show main app
  return (
    <NavigationContainer>
      <HomeStack />
    </NavigationContainer>
  );
};

const HomeStack = () => {
  return (
    <React.Fragment>
      <HomeScreen navigation={undefined} />
      <KYCScreen navigation={undefined} />
      <DepositScreen navigation={undefined} />
      <TransferScreen navigation={undefined} />
      <QRScreen navigation={undefined} />
      <TransactionsScreen navigation={undefined} />
    </React.Fragment>
  );
};

export default AppNavigator;