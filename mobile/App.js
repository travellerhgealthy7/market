import 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import LoginScreen from './src/screens/LoginScreen';
import ShopsScreen from './src/screens/ShopsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import useAuthStore from './src/stores/authStore';

const Stack = createNativeStackNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F8FAFC',
  },
};

export default function App() {
  const initialize = useAuthStore((state) => state.initializeFromStorage);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!token || !isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : user?.isProfileComplete ? (
          <>
            <Stack.Screen name="Shops" component={ShopsScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Shops" component={ShopsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
