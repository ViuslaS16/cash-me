import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, View } from "react-native";

const Button = ({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  iconBefore,
  iconAfter,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "secondary":
        return "bg-secondary";
      case "outline":
        return "border border-primary bg-transparent";
      case "ghost":
        return "bg-transparent";
      case "primary":
      default:
        return "bg-primary";
    }
  };

  const getTextStyles = () => {
    switch (variant) {
      case "outline":
      case "ghost":
        return "text-primary";
      default:
        return "text-white";
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return "py-2 px-4";
      case "lg":
        return "py-4 px-8";
      case "md":
      default:
        return "py-3 px-6";
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`rounded-xl flex-row justify-center items-center ${getVariantStyles()} ${getSizeStyles()} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "outline" ? "#06b6d4" : "white"} />
      ) : (
        <View className="flex-row items-center justify-center">
          {iconBefore && <View className="mr-2">{iconBefore}</View>}
          <Text className={`font-semibold text-center ${getTextStyles()} ${size === "lg" ? "text-lg" : "text-base"}`}>
            {title}
          </Text>
          {iconAfter && <View className="ml-2">{iconAfter}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default Button;
