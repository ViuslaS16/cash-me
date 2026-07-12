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
import { useDispatch } from "react-redux";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { pinCreated, checkSecurityStatus } from "../../store/slices/authSlice";

const SetupPinScreen = () => {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [step, setStep] = useState(1); // 1: Enter PIN, 2: Confirm PIN
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    (async () => {
      try {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        setIsBiometricSupported(compatible);
      } catch (e) {
        setIsBiometricSupported(false);
      }
    })();
  }, []);

  const handleNext = async () => {
    if (step === 1) {
      if (pin.length < 4) {
        Alert.alert("Invalid PIN", "PIN must be at least 4 digits");
        return;
      }
      setStep(2);
    } else {
      if (pin !== confirmPin) {
        Alert.alert("PIN Mismatch", "The PINs you entered do not match.");
        setConfirmPin("");
        return;
      }
      
      // Save PIN
      await SecureStore.setItemAsync("app_pin", pin);

      if (isBiometricSupported) {
        Alert.alert(
          "Enable Biometrics",
          "Would you like to use FaceID/Fingerprint to unlock the app in the future?",
          [
            {
              text: "No Thanks",
              style: "cancel",
              onPress: finishSetup
            },
            {
              text: "Yes, Enable",
              onPress: activateBiometrics
            }
          ]
        );
      } else {
        finishSetup();
      }
    }
  };

  const activateBiometrics = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to enable biometrics",
        fallbackLabel: "Cancel",
      });

      if (result.success) {
        await SecureStore.setItemAsync("biometrics_enabled", "true");
        finishSetup();
      } else {
        Alert.alert("Authentication Failed", "Biometrics were not enabled.", [{ text: "Proceed", onPress: finishSetup }]);
      }
    } catch (e) {
      finishSetup();
    }
  };

  const finishSetup = async () => {
    // Re-trigger security status evaluation which updates the global state
    await dispatch(checkSecurityStatus());
    dispatch(pinCreated());
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 32 }}>
        <View className="items-center mb-10">
          <View className="w-20 h-20 bg-primary/20 rounded-3xl justify-center items-center mb-6">
            <MaterialCommunityIcons name="lock-plus" size={50} color="#06b6d4" />
          </View>
          <Text className="text-white text-3xl font-black mb-2">
            {step === 1 ? "Create Secure PIN" : "Confirm Your PIN"}
          </Text>
          <Text className="text-slate-400 text-base font-medium text-center">
            {step === 1
              ? "This PIN will be required to unlock CashSave and protect your financial data."
              : "Re-enter your 4-digit PIN to confirm."}
          </Text>
        </View>

        <Input
          label={step === 1 ? "New PIN" : "Confirm PIN"}
          placeholder="••••"
          value={step === 1 ? pin : confirmPin}
          onChangeText={step === 1 ? setPin : setConfirmPin}
          secureTextEntry
          keyboardType="numeric"
          maxLength={4}
          className="text-center text-3xl tracking-[15px]" // Visual flair for PIN dot spacing
        />

        <Button
          title={step === 1 ? "Next" : "Complete Setup"}
          onPress={handleNext}
          className="mt-6"
        />

        {step === 2 && (
          <TouchableOpacity onPress={() => setStep(1)} className="mt-6 items-center mb-10">
            <Text className="text-slate-400 font-bold">Go Back</Text>
          </TouchableOpacity>
        )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SetupPinScreen;
