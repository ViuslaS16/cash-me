import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { setAppUnlocked, localLogout } from "../../store/slices/authSlice";

const LockScreen = () => {
  const [pin, setPin] = useState("");
  const [biometricLabel, setBiometricLabel] = useState("Biometrics");
  const [biometricIcon, setBiometricIcon] = useState("fingerprint");
  const dispatch = useDispatch();
  const { biometricsEnabled, user } = useSelector((state) => state.auth);

  useEffect(() => {
    (async () => {
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const hasFingerprint = supportedTypes.includes(
        LocalAuthentication.AuthenticationType.FINGERPRINT
      );
      const hasFaceId = supportedTypes.includes(
        LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
      );

      if (hasFaceId && hasFingerprint) {
        setBiometricLabel("Face ID / Fingerprint");
        setBiometricIcon("face-recognition");
      } else if (hasFaceId) {
        setBiometricLabel("Face ID");
        setBiometricIcon("face-recognition");
      } else if (hasFingerprint) {
        setBiometricLabel("Fingerprint / Touch ID");
        setBiometricIcon("fingerprint");
      }
    })();

    if (biometricsEnabled) {
      handleBiometricUnlock();
    }
  }, []);

  const handleBiometricUnlock = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock CashSave",
        fallbackLabel: "Use PIN",
      });

      if (result.success) {
        dispatch(setAppUnlocked(true));
      }
    }
  };

  const handlePinUnlock = async () => {
    if (pin.length < 4) return;
    
    // Read secure PIN
    const savedPin = await SecureStore.getItemAsync("app_pin");
    
    if (pin === savedPin) {
      dispatch(setAppUnlocked(true));
    } else {
      Alert.alert("Incorrect PIN", "The PIN you entered is incorrect. Please try again.");
      setPin("");
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out? This will wipe your local PIN and require you to login again with your email.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Log Out", 
          onPress: async () => {
            dispatch(localLogout());
          },
          style: "destructive"
        }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 32 }}>
        <View className="items-center mb-10">
          <View className="w-20 h-20 bg-primary/20 rounded-full justify-center items-center mb-6">
            <MaterialCommunityIcons name="lock" size={50} color="#06b6d4" />
          </View>
          <Text className="text-white text-3xl font-black mb-2">Welcome Back</Text>
          <Text className="text-slate-400 text-base font-medium">
            {user?.email || "Enter your PIN to unlock"}
          </Text>
        </View>

        <Input
          placeholder="••••"
          value={pin}
          onChangeText={setPin}
          secureTextEntry
          keyboardType="numeric"
          maxLength={4}
          className="text-center text-3xl tracking-[25px]"
        />

        <Button
          title="Unlock"
          onPress={handlePinUnlock}
          className="mt-4"
        />

        {biometricsEnabled && (
          <Button
            title={`Use ${biometricLabel}`}
            variant="outline"
            onPress={handleBiometricUnlock}
            className="mt-6 border-slate-700"
            iconBefore={<MaterialCommunityIcons name={biometricIcon} size={24} color="#06b6d4" />}
          />
        )}

        <TouchableOpacity onPress={handleLogout} className="mt-8 items-center border border-danger/50 rounded-xl py-3 px-4 bg-danger/10 mb-10">
          <Text className="text-danger font-bold uppercase tracking-wider text-sm flex-row">
            <MaterialCommunityIcons name="logout" size={16} /> Logout / Reset PIN
          </Text>
        </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LockScreen;
