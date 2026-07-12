import React, { useEffect } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSelector, useDispatch } from "react-redux";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { restoreSession } from "../store/slices/authSlice";
import { initializeDatabase } from "../lib/prisma";

// Auth Screens
import SplashScreen from "../screens/auth/SplashScreen";
import OnboardingScreen from "../screens/auth/OnboardingScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import SignUpScreen from "../screens/auth/SignUpScreen";
import VerifyOtpScreen from "../screens/auth/VerifyOtpScreen";
import SetupPinScreen from "../screens/auth/SetupPinScreen";
import LockScreen from "../screens/auth/LockScreen";

// Main Screens
import DashboardScreen from "../screens/main/DashboardScreen";
import AnalyticsScreen from "../screens/main/AnalyticsScreen";
import ScanReceiptScreen from "../screens/main/ScanReceiptScreen";
import ConfirmReceiptScreen from "../screens/main/ConfirmReceiptScreen";
import BudgetScreen from "../screens/main/BudgetScreen";
import ProfileScreen from "../screens/main/ProfileScreen";
import AddTransactionScreen from "../screens/main/AddTransactionScreen";
import AIScreen from "../screens/main/AIScreen";
import CategoryModal from "../screens/main/CategoryModal";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarStyle: {
        backgroundColor: "#1e293b",
        borderTopWidth: 0,
        height: 60,
        paddingBottom: 10,
      },
      tabBarActiveTintColor: "#06b6d4",
      tabBarInactiveTintColor: "#64748b",
      headerShown: false,
    }}
  >
    <Tab.Screen
      name="Home"
      component={DashboardScreen}
      options={{
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="home" color={color} size={size} />
        ),
      }}
    />
    <Tab.Screen
      name="Analytics"
      component={AnalyticsScreen}
      options={{
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="chart-arc" color={color} size={size} />
        ),
      }}
    />
    <Tab.Screen
      name="Budget"
      component={BudgetScreen}
      options={{
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="wallet" color={color} size={size} />
        ),
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="account" color={color} size={size} />
        ),
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated, hasPinSet, isAppUnlocked } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    // Initialize DB & restore session
    (async () => {
      await initializeDatabase();
      dispatch(restoreSession());
    })();
  }, [dispatch]);

  // Loading state while checking secure store
  if (isAuthenticated && hasPinSet === null) {
    return <SplashScreen />; // Re-use splash screen as a loading guard 
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Group>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
        </Stack.Group>
      ) : !hasPinSet ? (
        <Stack.Group>
          <Stack.Screen name="SetupPin" component={SetupPinScreen} />
        </Stack.Group>
      ) : !isAppUnlocked ? (
        <Stack.Group>
          <Stack.Screen name="Lock" component={LockScreen} />
        </Stack.Group>
      ) : (
        <Stack.Group>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="AddTransaction" component={AddTransactionScreen} />
          <Stack.Screen name="ScanReceipt" component={ScanReceiptScreen} />
          <Stack.Screen name="ConfirmReceipt" component={ConfirmReceiptScreen} />
          <Stack.Screen name="AI" component={AIScreen} />
          <Stack.Screen
            name="CategoryPicker"
            component={CategoryModal}
            options={{ presentation: "modal" }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
