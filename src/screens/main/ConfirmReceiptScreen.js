import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { performOCR } from "../../services/ocrService";
import { addTransactionDb } from "../../store/slices/transactionSlice";

const ConfirmReceiptScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.transactions);
  const { imageUri } = route.params;

  const [isLoading, setIsLoading] = useState(true);
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("Food");

  useEffect(() => {
    const processReceipt = async () => {
      try {
        const data = await performOCR(imageUri);
        setMerchant(data.merchant);
        setAmount(data.amount.toString());
        setDate(data.date);
        setCategory(data.category);
      } catch (error) {
        Alert.alert("OCR Error", "Failed to process receipt. Please enter details manually.");
      } finally {
        setIsLoading(false);
      }
    };

    processReceipt();
  }, [imageUri]);

  const handleSave = () => {
    if (!amount || !merchant) return;

    let categoryId = null;
    if (typeof category === "object" && category?.id) {
      categoryId = category.id;
    } else if (typeof category === "string") {
      const found = categories.find((c) => c.name.toLowerCase() === category.toLowerCase());
      if (found) categoryId = found.id;
    }

    const newTransaction = {
      type: "expense",
      amount: parseFloat(amount),
      category_id: categoryId,
      merchant,
      date,
    };

    dispatch(addTransactionDb(newTransaction));
    navigation.navigate("Main");
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-background justify-center items-center px-10">
        <ActivityIndicator size="large" color="#06b6d4" />
        <Text className="text-white text-xl font-black mt-6 text-center">Analyzing Receipt</Text>
        <Text className="text-slate-400 text-center mt-2">
          Our AI is extracting merchant details, totals, and dating your receipt...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-6 pt-4">
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="chevron-left" size={30} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-black ml-2">Confirm Details</Text>
        </View>

        {/* Receipt Preview */}
        <Card className="p-0 overflow-hidden mb-6 border border-slate-700">
          <Image source={{ uri: imageUri }} className="w-full h-48" resizeMode="cover" />
          <View className="absolute top-2 right-2 bg-emerald-500 px-3 py-1 rounded-full flex-row items-center">
            <MaterialCommunityIcons name="check-circle" size={14} color="white" />
            <Text className="text-white text-[10px] font-bold ml-1">AI SCANNED</Text>
          </View>
        </Card>

        <Input
          label="Merchant Name"
          placeholder="e.g. Starbucks"
          value={merchant}
          onChangeText={setMerchant}
          icon={<MaterialCommunityIcons name="store-outline" size={20} color="#64748b" />}
        />

        <Input
          label="Total Amount"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          icon={<Text className="text-slate-500 font-bold">LKR</Text>}
        />

        <Input
          label="Date"
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
          icon={<MaterialCommunityIcons name="calendar-outline" size={20} color="#64748b" />}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate("CategoryPicker", { type: "expense", onSelect: (cat) => setCategory(cat) })}
          className="mb-8"
        >
          <Text className="text-slate-400 text-sm font-medium mb-2 ml-1">Category</Text>
          <View className="flex-row items-center bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-4">
            <Text className="flex-1 text-white text-lg">
              {typeof category === "object" ? category?.name : category}
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#64748b" />
          </View>
        </TouchableOpacity>

        <Button title="Confirm & Save" onPress={handleSave} className="mb-4" />
        
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="items-center py-4 mb-10"
        >
          <Text className="text-danger font-bold">Retake Photo</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ConfirmReceiptScreen;
