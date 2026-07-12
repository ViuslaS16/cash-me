import React, { useEffect, useRef } from "react";
import { View, Text, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const SplashScreen = () => {
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      }),
    ]).start();


    const timer = setTimeout(() => {
      navigation.replace("Onboarding");
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-background justify-center items-center">
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          alignItems: "center",
        }}
      >
        <View className="w-24 h-24 bg-primary/20 rounded-3xl justify-center items-center mb-6">
          <MaterialCommunityIcons name="shield-check" size={60} color="#06b6d4" />
        </View>

        <Text className="text-white text-5xl font-black tracking-widest uppercase">
          CASHSAVE
        </Text>
        <Text className="text-slate-400 text-lg font-medium mt-2 tracking-wide">
          Secure Finance
        </Text>
      </Animated.View>

      <View className="absolute bottom-20 w-full px-12 items-center">
        <View className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <Animated.View
            className="h-full bg-primary"
            style={{
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            }}
          />
        </View>
        <Text className="text-slate-500 text-sm mt-4">Loading Assets...</Text>
      </View>
    </View>
  );
};

export default SplashScreen;
