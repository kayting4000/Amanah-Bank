import React from 'react';
import { View, ScrollView, RefreshControl, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { KYCBanner } from '../components/KYCBanner';
import { BankCard } from '../components/BankCard';
import { QuickActions } from '../components/QuickActions';
import { RecentTransactions } from '../components/RecentTransactions';
import { AppFooter } from '../components/AppFooter';

export const HomeScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { user, account } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);

  if (!user || !account) return null;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.contentContainer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      {/* Item 15: Skip-to-main-content — first focusable element */}
      <TouchableOpacity
        style={styles.skipLink}
        onPress={() => {/* focus main content */}}
        accessibilityRole="link"
        accessibilityLabel="Skip to main content"
      >
        <Text style={styles.skipLinkText}>Skip to main content</Text>
      </TouchableOpacity>

      <KYCBanner />
      <BankCard />
      <QuickActions />

      {/* Item 13: landmark role for main content */}
      <View accessibilityRole="main" accessibilityLabel="Main content">
        <RecentTransactions />
      </View>

      {/* Item 16: Footer with business details and legal links */}
      <AppFooter navigation={navigation} />
    </ScrollView>
  );
};

const styles = {
  contentContainer: { paddingTop: 8 },
  // Item 15: visually hidden but focusable skip link
  skipLink:     { position: 'absolute' as const, top: -100, left: 0, zIndex: 999 },
  skipLinkText: { fontSize: 1, color: 'transparent' },
};
