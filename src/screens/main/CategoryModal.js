import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";

const STATIC_CATEGORIES = [
  { id: 1, name: "Food", icon: "🍔", type: "expense" },
  { id: 2, name: "Transport", icon: "🚗", type: "expense" },
  { id: 3, name: "Shopping", icon: "🛍️", type: "expense" },
  { id: 4, name: "Entertainment", icon: "🎬", type: "expense" },
  { id: 5, name: "Bills", icon: "📝", type: "expense" },
  { id: 6, name: "Salary", icon: "💰", type: "income" },
  { id: 7, name: "Gift", icon: "🎁", type: "income" },
  { id: 8, name: "Other", icon: "💵", type: "expense" },
];

const CategoryModal = ({ navigation, route }) => {
  const { categories } = useSelector((state) => state.transactions);
  const { type, onSelect } = route.params || { type: "expense" };
  const [search, setSearch] = useState("");

  const activeCategories = categories && categories.length > 0 ? categories : STATIC_CATEGORIES;

  const filteredCategories = activeCategories.filter(
    (cat) =>
      cat.type === type &&
      cat.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (category) => {
    onSelect(category);
    navigation.goBack();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handleSelect(item)}
      className="flex-1 items-center justify-center p-4 m-2 bg-slate-800 rounded-2xl border border-slate-700"
    >
      <View className="w-14 h-14 bg-slate-700 rounded-full justify-center items-center mb-3">
        <Text className="text-3xl">{item.icon}</Text>
      </View>
      <Text className="text-white font-bold text-center">{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 py-4">
        <Text className="text-white text-xl font-black">Select Category</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="close" size={28} color="#64748b" />
        </TouchableOpacity>
      </View>

      <View className="px-6 mb-6">
        <View className="flex-row items-center bg-slate-800 rounded-xl px-4 py-2 border border-slate-700">
          <MaterialCommunityIcons name="magnify" size={20} color="#64748b" />
          <TextInput
            placeholder="Search categories..."
            placeholderTextColor="#64748b"
            value={search}
            onChangeText={setSearch}
            className="flex-1 ml-2 text-white text-base"
          />
        </View>
      </View>

      <FlatList
        data={filteredCategories}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
        className="px-4"
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Text className="text-slate-500">No categories found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default CategoryModal;
