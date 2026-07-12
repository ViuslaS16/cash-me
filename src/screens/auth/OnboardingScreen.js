import React, { useState, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  Dimensions,
  TouchableOpacity} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import Button from "../../components/Button";

const { width, height } = Dimensions.get("window");

const OnboardingData = [
  {
    id: "1",
    title: "Smart Expense\nTracking",
    description:
      "Automatically categorize your spending and see exactly where your money goes.",
    icon: "chart-line-variant",
  },
  {
    id: "2",
    title: "AI-Powered\nInsights",
    description:
      "Track your spending habits automatically. Our AI identifies saving opportunities.",
    icon: "brain",
  },
  {
    id: "3",
    title: "Bank-Grade\nSecurity",
    description:
      "Your data is protected by 256-bit encryption and secure biometric access.",
    icon: "lock-check",
  },
];

const OnboardingScreen = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const navigation = useNavigation();

  const handleNext = () => {
    if (currentIndex < OnboardingData.length - 1) {
      flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
    } else {
      navigation.replace("Login");
    }
  };

  const handleSkip = () => {
    navigation.replace("Login");
  };

  const renderItem = ({ item }) => (
    <View style={{ width }} className="px-8 items-center justify-center">
      <View className="mb-12 w-64 h-64 bg-slate-800/50 rounded-full justify-center items-center">
        <MaterialCommunityIcons name={item.icon} size={150} color="#06b6d4" />
      </View>
      <Text className="text-white text-3xl font-black text-center mb-4 leading-relaxed">
        {item.title}
      </Text>
      <Text className="text-slate-400 text-lg text-center leading-6 px-4">
        {item.description}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row justify-end px-6 pt-4">
        {currentIndex < OnboardingData.length - 1 && (
          <TouchableOpacity onPress={handleSkip}>
            <Text className="text-slate-400 font-semibold text-base">Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={OnboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      <View className="px-8 pb-12">
        <View className="flex-row justify-center mb-10">
          {OnboardingData.map((_, index) => (
            <View
              key={index}
              className={`h-1.5 rounded-full mx-1 ${
                currentIndex === index ? "w-8 bg-primary" : "w-2 bg-slate-700"
              }`}
            />
          ))}
        </View>

        <Button
          title={currentIndex === OnboardingData.length - 1 ? "Get Started" : "Next"}
          onPress={handleNext}
          iconAfter={
            currentIndex < OnboardingData.length - 1 ? (
              <MaterialCommunityIcons name="arrow-right" size={20} color="white" />
            ) : null
          }
        />

        {currentIndex === OnboardingData.length - 1 && (
          <View className="flex-row justify-center mt-6">
            <Text className="text-slate-400 text-base">
              Already have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text className="text-primary font-bold text-base">Log In</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default OnboardingScreen;
