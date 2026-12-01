import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DatabaseProvider } from './providers/DatabaseProvider';
import { AuthProvider } from './providers/AuthProvider';
import { SyncProvider } from './providers/SyncProvider';
import { RootNavigator } from '../navigation/RootNavigator';
import { seedDatabase } from '../database/seed';

export const App = () => {
  useEffect(() => {
    void seedDatabase();
  }, []);

  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <AuthProvider>
          <SyncProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </SyncProvider>
        </AuthProvider>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
};
