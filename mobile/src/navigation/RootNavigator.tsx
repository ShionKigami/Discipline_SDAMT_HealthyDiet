import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthStack } from './AuthStack';
import { MainStack } from './MainStack';
import { useAuthVM } from '../viewmodels/useAuthVM';

const Stack = createStackNavigator();

export const RootNavigator = () => {
  const user = useAuthVM((s) => s.user);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="Main" component={MainStack} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};
