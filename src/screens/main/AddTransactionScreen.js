import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { addTransactionDb } from "../../store/slices/transactionSlice";

const AddTransactionScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.transactions);

  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [merchant, setMerchant] = useState("");

  const handleSave = () => {
    if (!amount || !category) return;

    const newTransaction = {
      type,
      amount: parseFloat(amount),
      // We push category_id if available, otherwise just its name (Supabase handles mapping logic in the slice)
      category_id: category.id,
      merchant,
      description,
      date,
    };

    dispatch(addTransactionDb(newTransaction));
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
          <MaterialCommunityIcons name="chevron-left" size={30} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-xl font-black ml-2">Add Transaction</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="px-6 pt-4" keyboardShouldPersistTaps="handled">
          {/* Type Toggle */}
          <View className="flex-row bg-slate-800 p-1 rounded-2xl mb-8">
            <TouchableOpacity
              onPress={() => setType("expense")}
              className={`flex-1 py-3 items-center rounded-xl ${
                type === "expense" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-bold ${
                  type === "expense" ? "text-primary" : "text-slate-400"
                }`}
              >
                Expense
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setType("income")}
              className={`flex-1 py-3 items-center rounded-xl ${
                type === "income" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-bold ${
                  type === "income" ? "text-emerald-500" : "text-slate-400"
                }`}
              >
                Income
              </Text>
            </TouchableOpacity>
          </View>

          {/* Amount Input */}
          <View className="items-center mb-10">
            <Text className="text-slate-400 text-sm font-semibold uppercase tracking-widest mb-2">
              Amount
            </Text>
            <View className="flex-row items-center justify-center">
              <Text className="text-primary text-5xl font-black mr-3">LKR</Text>
              <TextInput
                placeholder="0.00"
                placeholderTextColor="#64748b"
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                className="text-white text-5xl font-black min-w-[120px]"
              />
            </View>
          </View>

          {/* Category Picker */}
          <TouchableOpacity
            onPress={() => navigation.navigate("CategoryPicker", { type, onSelect: setCategory })}
            className="mb-6"
          >
            <Text className="text-slate-400 text-sm font-medium mb-2 ml-1">Category</Text>
            <View className="flex-row items-center bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-4">
              <View className="w-10 h-10 bg-slate-700 rounded-lg justify-center items-center mr-4">
                <Text className="text-xl">{category?.icon || "✨"}</Text>
              </View>
              <Text className={`flex-1 text-lg ${category ? "text-white" : "text-slate-500"}`}>
                {category?.name || "Select Category"}
              </Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#64748b" />
            </View>
          </TouchableOpacity>

          <Input
            label="Merchant"
            placeholder="Where did you spend?"
            value={merchant}
            onChangeText={setMerchant}
            icon={<MaterialCommunityIcons name="store-outline" size={20} color="#64748b" />}
          />

          <Input
            label="Date"
            placeholder="YYYY-MM-DD"
            value={date}
            onChangeText={setDate}
            icon={<MaterialCommunityIcons name="calendar-outline" size={20} color="#64748b" />}
          />

          <Input
            label="Description"
            placeholder="Optional note"
            value={description}
            onChangeText={setDescription}
            icon={<MaterialCommunityIcons name="text-subject" size={20} color="#64748b" />}
          />

          <Button title="Save Transaction" onPress={handleSave} className="mt-6 mb-12" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddTransactionScreen;
