import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import { localSignUp } from "../../store/slices/authSlice";
import Input from "../../components/Input";
import Button from "../../components/Button";

// Helper function to send OTP email via Resend
export const sendOtpEmail = async (email, otp) => {
  const url = "https://api.resend.com/emails";
  const apiKey = process.env.EXPO_PUBLIC_RESEND_API_KEY || "re_BBBNLdfu_D7kVam37QRM5k2qBbBc5wWRH";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from: "CashSave <onboarding@resend.dev>",
      to: [email],
      subject: "Verify your CashSave Account",
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #1e293b; background-color: #f8fafc; border-radius: 12px;">
          <h2 style="color: #06b6d4;">Welcome to CashSave!</h2>
          <p style="font-size: 16px;">Please use the following 6-digit One-Time Password (OTP) to verify your email address and activate your account:</p>
          <div style="font-size: 36px; font-weight: 900; color: #06b6d4; letter-spacing: 4px; padding: 12px 24px; background-color: #ffffff; border: 2px solid #e2e8f0; display: inline-block; border-radius: 8px; margin: 15px 0;">
            ${otp}
          </div>
          <p style="font-size: 14px; color: #64748b;">This code is valid for 10 minutes. If you did not request this code, you can safely ignore this email.</p>
        </div>
      `
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Resend API Error details:", errorText);
    throw new Error("Failed to send verification email. Please verify your email address is correct.");
  }
};

const VerifyOtpScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();

  const { fullName, email, password, employmentStatus, monthlySalary, initialOtp } = route.params;
  
  const [otp, setOtp] = useState("");
  const [currentOtp, setCurrentOtp] = useState(initialOtp);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async () => {
    if (otp.length < 6) {
      Alert.alert("Error", "Please enter the full 6-digit code.");
      return;
    }

    if (otp !== currentOtp.toString()) {
      Alert.alert("Verification Failed", "The code you entered is incorrect. Please try again.");
      return;
    }

    setLoading(true);
    try {
      // Correct OTP: create account locally in SQLite
      const resultAction = await dispatch(localSignUp({ fullName, email, password, employmentStatus, monthlySalary }));
      setLoading(false);

      if (localSignUp.rejected.match(resultAction)) {
        Alert.alert("Registration Failed", resultAction.payload || "Failed to create local account.");
      }
    } catch (err) {
      setLoading(false);
      Alert.alert("Connection Error", err.message || "Failed to complete local registration.");
    }
  };

  const handleResend = async () => {
    setResending(true);
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    
    console.log("\n==========================================");
    console.log("🔑 [DEVELOPER TEST] Resent OTP Code:", newOtp);
    console.log("==========================================\n");

    try {
      await sendOtpEmail(email, newOtp);
      setCurrentOtp(newOtp);
      setTimer(30);
      Alert.alert("Code Resent", "A new verification code has been sent to your email.");
    } catch (error) {
      setCurrentOtp(newOtp);
      setTimer(30);
      Alert.alert(
        "Verification Notice",
        "Resend Sandbox limit: New verification code has been printed to your Metro console."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="px-8 pt-10" keyboardShouldPersistTaps="handled">
          <View className="items-center mb-10">
            <View className="w-20 h-20 bg-primary/20 rounded-3xl justify-center items-center mb-6">
              <MaterialCommunityIcons name="email-check-outline" size={50} color="#06b6d4" />
            </View>
            <Text className="text-white text-3xl font-black mb-2">Verify Email</Text>
            <Text className="text-slate-400 text-base font-medium text-center">
              We've sent a 6-digit verification code to
            </Text>
            <Text className="text-primary text-base font-bold text-center mt-1">
              {email}
            </Text>
          </View>

          <Input
            label="Verification Code"
            placeholder="123456"
            value={otp}
            onChangeText={setOtp}
            keyboardType="numeric"
            maxLength={6}
            icon={<MaterialCommunityIcons name="key-outline" size={20} color="#64748b" />}
          />

          <Button
            title="Verify & Create Account"
            onPress={handleVerify}
            loading={loading}
            className="mt-4 mb-6"
          />

          <View className="flex-row justify-between items-center mb-10 px-1">
            <Text className="text-slate-400 text-sm">
              Didn't receive a code?
            </Text>
            {timer > 0 ? (
              <Text className="text-slate-500 text-sm font-semibold">
                Resend in {timer}s
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend} disabled={resending}>
                <Text className="text-primary font-bold text-sm">
                  {resending ? "Sending..." : "Resend Code"}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate("SignUp")}
            className="items-center py-4 mb-10"
          >
            <Text className="text-slate-500 font-bold">Back to Sign Up</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default VerifyOtpScreen;
