import React from "react";
import { View } from "react-native";

const Card = ({ children, className = "", variant = "default", padding = true }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "outline":
        return "border border-slate-700 bg-transparent";
      case "elevated":
        return "bg-surface shadow-lg shadow-black/20";
      case "default":
      default:
        return "bg-surface";
    }
  };

  return (
    <View
      className={`rounded-2xl ${getVariantStyles()} ${padding ? "p-4" : ""} ${className}`}
    >
      {children}
    </View>
  );
};

export default Card;
