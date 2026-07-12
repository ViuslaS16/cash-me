import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { COLORS } from "../utils/theme";

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = true,
  spellCheck,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  className = "",
  containerClassName = "",
}) => {
  return (
    <View className={`mb-4 ${containerClassName}`}>
      {label && (
        <Text className="text-slate-400 text-sm font-medium mb-2 ml-1">
          {label}
        </Text>
      )}
      <View
        className={`flex-row items-center bg-slate-800/50 border ${
          error ? "border-danger" : "border-slate-700"
        } rounded-xl px-4 py-3 ${className}`}
      >
        {icon && <View className="mr-3">{icon}</View>}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#64748b"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={secureTextEntry ? false : autoCorrect}
          spellCheck={secureTextEntry ? false : spellCheck}
          className="flex-1 text-white text-base"
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} className="ml-3">
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text className="text-danger text-xs mt-1 ml-1">{error}</Text>
      )}
    </View>
  );
};

export default Input;
