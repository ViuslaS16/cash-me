import React, { useState, useRef, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const ScanReceiptScreen = () => {
  const navigation = useNavigation();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState("back");
  const [flash, setFlash] = useState("off");
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  if (!permission) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="#06b6d4" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-background justify-center items-center px-8">
        <Text className="text-white text-xl font-bold mb-4 text-center">
          Camera Permission Required
        </Text>
        <Text className="text-slate-400 text-center mb-8">
          We need access to your camera to scan receipts and automatically track
          your expenses.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-primary px-8 py-4 rounded-xl"
        >
          <Text className="text-white font-bold">Grant Access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current && !isCapturing) {
      setIsCapturing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
        });
        // Navigate to confirmation screen with the image
        navigation.navigate("ConfirmReceipt", { imageUri: photo.uri });
      } catch (error) {
        console.error("Failed to take picture:", error);
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const toggleFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const toggleFlash = () => {
    setFlash((current) => (current === "off" ? "on" : "off"));
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
      >
        <SafeAreaView className="flex-1">
          {/* Header */}
          <View className="flex-row justify-between items-center px-6 py-4">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="w-10 h-10 bg-black/40 rounded-full justify-center items-center"
            >
              <MaterialCommunityIcons name="close" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={toggleFlash}
              className="w-10 h-10 bg-black/40 rounded-full justify-center items-center"
            >
              <MaterialCommunityIcons
                name={flash === "on" ? "flash" : "flash-off"}
                size={24}
                color="white"
              />
            </TouchableOpacity>
          </View>

          {/* Scanner Frame */}
          <View className="flex-1 justify-center items-center px-10">
            <View className="w-full aspect-[3/4] border-2 border-primary/50 relative">
              {/* Corner Accents */}
              <View className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary" />
              <View className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary" />
              <View className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary" />
              <View className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary" />

              <View className="absolute top-1/2 left-0 right-0 h-[1px] bg-primary/30" />
            </View>
            <Text className="text-white text-base font-bold mt-12 bg-black/40 px-6 py-2 rounded-full overflow-hidden">
              Align receipt within frame
            </Text>
          </View>

          {/* Controls */}
          <View className="flex-row justify-around items-center px-6 pb-12">
            <TouchableOpacity className="w-12 h-12 bg-black/40 rounded-full justify-center items-center">
              <MaterialCommunityIcons
                name="image-multiple-outline"
                size={28}
                color="white"
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={takePicture}
              disabled={isCapturing}
              className="w-20 h-20 rounded-full border-4 border-white justify-center items-center"
            >
              <View className="w-16 h-16 bg-white rounded-full" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={toggleFacing}
              className="w-12 h-12 bg-black/40 rounded-full justify-center items-center"
            >
              <MaterialCommunityIcons
                name="camera-flip-outline"
                size={28}
                color="white"
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </CameraView>
      {isCapturing && (
        <View className="absolute inset-0 bg-black/60 justify-center items-center">
          <ActivityIndicator size="large" color="#06b6d4" />
          <Text className="text-white font-bold mt-4">Processing...</Text>
        </View>
      )}
    </View>
  );
};

export default ScanReceiptScreen;
