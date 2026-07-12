import React, { useState, useEffect } from "react";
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
import * as LocalAuthentication from "expo-local-authentication";
import { localLogin } from "../../store/slices/authSlice";
import Input from "../../components/Input";
import Button from "../../components/Button";



const LoginScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState("Biometrics");
  const [biometricIcon, setBiometricIcon] = useState("fingerprint");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      
      if (hasHardware && isEnrolled) {
        setIsBiometricSupported(true);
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
      }
    })();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    
    setLoading(true);
    try {
      const resultAction = await dispatch(localLogin({ email: email.trim(), password }));
      setLoading(false);

      if (localLogin.rejected.match(resultAction)) {
        Alert.alert("Login Failed", resultAction.payload || "Incorrect email or password.");
      }
    } catch (err) {
      setLoading(false);
      Alert.alert("Connection Error", err.message || "Failed to connect to the server.");
      console.error("Login exception:", err);
    }
  };

  const handleBiometricAuth = async () => {
    const hasEnrollment = await LocalAuthentication.isEnrolledAsync();
    if (!hasEnrollment) {
      Alert.alert("Error", "No biometrics enrolled on this device");
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Authenticate with Biometrics",
      fallbackLabel: "Use Password",
    });

    if (result.success) {
      Alert.alert("Biometrics success", "Link to token coming soon.");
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
              <MaterialCommunityIcons name="shield-lock" size={50} color="#06b6d4" />
            </View>
            <Text className="text-white text-3xl font-black mb-2">Welcome Back</Text>
            <Text className="text-slate-400 text-base font-medium">
              Secure access to your finances
            </Text>
          </View>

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
            placeholder="Enter your password"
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

          <TouchableOpacity className="items-end mb-8">
            <Text className="text-primary font-semibold">Forgot Password?</Text>
          </TouchableOpacity>

          <Button title="Log In" onPress={handleLogin} loading={loading} className="mb-6" />

          {isBiometricSupported && (
            <Button
              title={`Use ${biometricLabel}`}
              variant="outline"
              onPress={handleBiometricAuth}
              className="mb-6"
              iconBefore={
                <MaterialCommunityIcons name={biometricIcon} size={24} color="#06b6d4" />
              }
            />
          )}



          <View className="flex-row justify-center mb-10">
            <Text className="text-slate-400 text-base">Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
              <Text className="text-primary font-bold text-base">Sign Up</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center justify-center mb-12">
            <MaterialCommunityIcons name="lock-outline" size={14} color="#475569" />
            <Text className="text-slate-500 text-xs ml-2">Secure 256-bit encryption</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;
