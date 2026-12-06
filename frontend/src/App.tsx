import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { HomeScreen } from './screens/HomeScreen';
import { KYCScreen } from './screens/KYCScreen';
import { DepositScreen } from './screens/DepositScreen';
import { TransferScreen } from './screens/TransferScreen';
import { QRScreen } from './screens/QRScreen';
import { TransactionsScreen } from './screens/TransactionsScreen';
import { ReceiptModal } from './screens/ReceiptModal';
import { useAuthStore } from './store/auth.store';

const Stack = createStackNavigator();

export default function App(): React.JSX.Element {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="KYC" component={KYCScreen} />
            <Stack.Screen name="Deposit" component={DepositScreen} />
            <Stack.Screen name="Transfer" component={TransferScreen} />
            <Stack.Screen name="QR" component={QRScreen} />
            <Stack.Screen name="Transactions" component={TransactionsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}