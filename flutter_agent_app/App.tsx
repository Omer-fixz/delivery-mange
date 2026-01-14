import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

// Screens
import AuthScreen from './src/screens/AuthScreen';
import RegistrationScreen from './src/screens/RegistrationScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import OrderDetailsScreen from './src/screens/OrderDetailsScreen';

// Context
import { AuthProvider } from './src/context/AuthContext';
import { OrderProvider } from './src/context/OrderContext';

const Stack = createStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <OrderProvider>
        <PaperProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Auth"
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#2E7D32',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            >
              <Stack.Screen
                name="Auth"
                component={AuthScreen}
                options={{ title: 'تسجيل الدخول' }}
              />
              <Stack.Screen
                name="Registration"
                component={RegistrationScreen}
                options={{ title: 'التسجيل' }}
              />
              <Stack.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{ title: 'لوحة التحكم' }}
              />
              <Stack.Screen
                name="OrderDetails"
                component={OrderDetailsScreen}
                options={{ title: 'تفاصيل الطلب' }}
              />
            </Stack.Navigator>
            <StatusBar style="light" />
          </NavigationContainer>
        </PaperProvider>
      </OrderProvider>
    </AuthProvider>
  );
}
