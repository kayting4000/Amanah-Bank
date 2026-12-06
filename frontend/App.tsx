import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { KYCScreen } from './src/screens/KYCScreen';
import { DepositScreen } from './src/screens/DepositScreen';
import { TransferScreen } from './src/screens/TransferScreen';
import { QRScreen } from './src/screens/QRScreen';
import { TransactionsScreen } from './src/screens/TransactionsScreen';
import { PrivacyPolicyScreen } from './src/screens/PrivacyPolicyScreen';
import {
  TermsScreen,
  RefundPolicyScreen,
  CookiePolicyScreen,
  ContactScreen,
  DeleteAccountScreen,
} from './src/screens/LegalScreens';
import { useAuthStore } from './src/store/auth.store';

const Stack = createStackNavigator();

export default function App(): React.JSX.Element {
  const { user, isLoading, loadInitialState } = useAuthStore();

  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

  if (isLoading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Auth screens */}
        {!user ? (
          <>
            <Stack.Screen name="Login"    component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home"         component={HomeScreen} />
            <Stack.Screen name="KYC"          component={KYCScreen} />
            <Stack.Screen name="Deposit"      component={DepositScreen} />
            <Stack.Screen name="Transfer"     component={TransferScreen} />
            <Stack.Screen name="QR"           component={QRScreen} />
            <Stack.Screen name="Transactions" component={TransactionsScreen} />
          </>
        )}
        {/* Legal screens — always accessible (Items 1–4, 16, 20) */}
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="Terms"         component={TermsScreen} />
        <Stack.Screen name="RefundPolicy"  component={RefundPolicyScreen} />
        <Stack.Screen name="CookiePolicy"  component={CookiePolicyScreen} />
        <Stack.Screen name="Contact"       component={ContactScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
