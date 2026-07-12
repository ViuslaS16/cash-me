import React, { useState, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { getFinancialAdvice } from "../../services/aiService";

const AIScreen = () => {
  const [messages, setMessages] = useState([
    {
      id: "1",
      text: "Hello! I'm your CashSave AI advisor. How can I help you optimize your finances today?",
      sender: "ai",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef();
  
  // Extract all user transactions from Redux to feed into the AI
  const transactions = useSelector((state) => state.transactions?.transactions || []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { id: Date.now().toString(), text: input, sender: "user" };
    const newHistory = [...messages, userMessage];
    
    setMessages(newHistory);
    setInput("");
    setIsTyping(true);

    try {
      // Pass the entire conversation history AND the real data to the AI Service
      const response = await getFinancialAdvice(newHistory, transactions);
      const aiResponse = { id: (Date.now() + 1).toString(), text: response, sender: "ai" };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsTyping(false);
    }
  };


  const suggestions = [
    "How is my food budget?",
    "Can I afford a new phone?",
    "Where can I save more?",
  ];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        {/* Header */}
        <View className="flex-row items-center px-6 py-4 border-b border-slate-800">
          <View className="w-10 h-10 bg-primary/20 rounded-full justify-center items-center mr-3">
            <MaterialCommunityIcons name="robot" size={24} color="#06b6d4" />
          </View>
          <View>
            <Text className="text-white font-black text-lg">AI Advisor</Text>
            <Text className="text-emerald-500 text-xs font-bold uppercase">Online</Text>
          </View>
        </View>

        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() => scrollViewRef.current.scrollToEnd({ animated: true })}
          className="flex-1 px-6 pt-4"
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              className={`mb-6 max-w-[80%] ${
                msg.sender === "user" ? "self-end" : "self-start"
              }`}
            >
              <View
                className={`p-4 rounded-2xl ${
                  msg.sender === "user"
                    ? "bg-primary rounded-tr-none"
                    : "bg-slate-800 border border-slate-700 rounded-tl-none"
                }`}
              >
                <Text
                  className={`text-base leading-6 ${
                    msg.sender === "user" ? "text-white font-medium" : "text-slate-200"
                  }`}
                >
                  {msg.text}
                </Text>
              </View>
              <Text className="text-slate-500 text-[10px] mt-2 ml-1">
                {msg.sender === "user" ? "Sent" : "AI Advisor"}
              </Text>
            </View>
          ))}
          {isTyping && (
            <View className="self-start bg-slate-800 border border-slate-700 p-4 rounded-2xl rounded-tl-none mb-6">
              <Text className="text-slate-400 italic">Thinking...</Text>
            </View>
          )}
        </ScrollView>

        {/* Suggestions */}
        <View className="px-6 py-2">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {suggestions.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => setInput(s)}
                className="bg-slate-800/50 border border-slate-700 px-4 py-2 rounded-full mr-2"
              >
                <Text className="text-slate-400 text-sm">{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Field */}
        <View className="p-4 bg-slate-900 border-t border-slate-800">
          <View className="flex-row items-center bg-slate-800 rounded-2xl px-4 py-1">
            <TextInput
              placeholder="Ask anything about your money..."
              placeholderTextColor="#64748b"
              value={input}
              onChangeText={setInput}
              multiline
              className="flex-1 text-white text-base py-3"
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!input.trim()}
              className={`w-10 h-10 rounded-full justify-center items-center ml-2 ${
                input.trim() ? "bg-primary" : "bg-slate-700"
              }`}
            >
              <MaterialCommunityIcons name="send" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AIScreen;
