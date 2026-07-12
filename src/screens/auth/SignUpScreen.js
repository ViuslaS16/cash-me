import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useDispatch } from "react-redux";

import { sendOtpEmail } from "./VerifyOtpScreen";
import Input from "../../components/Input";
import Button from "../../components/Button";



const SignUpScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [employmentStatus, setEmploymentStatus] = useState("freelancer"); // "freelancer" or "permanent"
  const [monthlySalary, setMonthlySalary] = useState("");

  const handleSignUp = async () => {
    if (!fullName || !email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    
    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters long.");
      return;
    }

    if (employmentStatus === "permanent") {
      if (!monthlySalary || isNaN(Number(monthlySalary)) || Number(monthlySalary) <= 0) {
        Alert.alert("Invalid Salary", "Please enter a valid monthly salary.");
        return;
      }
    }

    setLoading(true);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    console.log("\n==========================================");
    console.log("🔑 [DEVELOPER TEST] Generated OTP Code:", otp);
    console.log("==========================================\n");

    try {
      await sendOtpEmail(email.trim(), otp);
      setLoading(false);
      navigation.navigate("VerifyOtp", {
        fullName,
        email: email.trim(),
        password,
        employmentStatus,
        monthlySalary: employmentStatus === "permanent" ? Number(monthlySalary) : 0,
        initialOtp: otp
      });
    } catch (err) {
      setLoading(false);
      // Sandbox bypass helper: print code to terminal and allow proceeding
      Alert.alert(
        "Verification Notice",
        "Resend Sandbox limit: Verification code has been printed to your Metro console. Redirecting to verification screen...",
        [
          {
            text: "Proceed",
            onPress: () => {
              navigation.navigate("VerifyOtp", {
                fullName,
                email: email.trim(),
                password,
                employmentStatus,
                monthlySalary: employmentStatus === "permanent" ? Number(monthlySalary) : 0,
                initialOtp: otp
              });
            }
          }
        ]
      );
    }
  };



  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="px-8 pt-6" keyboardShouldPersistTaps="handled">
          <View className="items-center mb-10">
            <View className="w-20 h-20 bg-primary/20 rounded-3xl justify-center items-center mb-6">
              <MaterialCommunityIcons name="account-plus-outline" size={50} color="#06b6d4" />
            </View>
            <Text className="text-white text-3xl font-black mb-2">Create Account</Text>
            <Text className="text-slate-400 text-base font-medium text-center">
              Start tracking your future today with CashSave.
            </Text>
          </View>

          <Input
            label="Full Name"
            placeholder="John Doe"
            value={fullName}
            onChangeText={setFullName}
            icon={<MaterialCommunityIcons name="account-outline" size={20} color="#64748b" />}
          />

          <Input
            label="Email Address"
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            icon={<MaterialCommunityIcons name="email-outline" size={20} color="#64748b" />}
          />

          <Input
            label="Password"
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!isPasswordVisible}
            icon={<MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" />}
            rightIcon={
              <MaterialCommunityIcons
                name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#64748b"
              />
            }
            onRightIconPress={() => setIsPasswordVisible(!isPasswordVisible)}
          />

          {/* Employment Status Selector */}
          <View className="mb-6">
            <Text className="text-slate-400 font-semibold mb-2 ml-1 text-sm">Employment Status</Text>
            <View className="flex-row bg-slate-900 rounded-2xl p-1 border border-slate-800">
              <TouchableOpacity
                onPress={() => setEmploymentStatus("freelancer")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  employmentStatus === "freelancer" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  employmentStatus === "freelancer" ? "text-slate-950" : "text-slate-400"
                }`}>
                  Freelancer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setEmploymentStatus("permanent")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  employmentStatus === "permanent" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  employmentStatus === "permanent" ? "text-slate-950" : "text-slate-400"
                }`}>
                  Permanent Employee
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Conditional Monthly Salary Input */}
          {employmentStatus === "permanent" && (
            <Input
              label="Monthly Salary (LKR)"
              placeholder="5000"
              value={monthlySalary}
              onChangeText={setMonthlySalary}
              keyboardType="numeric"
              icon={<MaterialCommunityIcons name="cash-multiple" size={20} color="#64748b" />}
            />
          )}

          <Button title="Create Account" onPress={handleSignUp} loading={loading} className="mt-4 mb-6" />



          <View className="flex-row justify-center mb-10">
            <Text className="text-slate-400 text-base">Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text className="text-primary font-bold text-base">Log In</Text>
            </TouchableOpacity>
          </View>

          <View className="items-center mb-12">
            <Text className="text-slate-500 text-[10px] text-center px-4">
              By signing up, you agree to our Terms of Service and Privacy Policy.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpScreen;
