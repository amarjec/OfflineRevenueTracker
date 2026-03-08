import React from 'react';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import AddSaleScreen from '../screens/AddSaleScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import {COLORS} from '../constants/theme';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.bg,
    card: COLORS.card,
    text: COLORS.text,
    border: COLORS.border,
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: {backgroundColor: COLORS.bg},
          headerTitleStyle: {color: COLORS.text, fontSize: 20, fontWeight: '700'},
        }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{title: 'Daily Ledger'}} />
        <Stack.Screen name="AddSale" component={AddSaleScreen} options={{title: 'Add Sale'}} />
        <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{title: 'Add Expense'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
