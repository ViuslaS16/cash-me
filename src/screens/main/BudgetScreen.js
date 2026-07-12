import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { useSelector } from "react-redux";

const BudgetScreen = () => {
  const { budgets } = useSelector((state) => state.budgets);
  const { transactions, categories } = useSelector((state) => state.transactions);

  const colors = ["#06b6d4", "#ec4899", "#10b981", "#f59e0b"];

  const mappedBudgets = budgets.map((b, i) => {
    const categoryName = categories.find((c) => c.id === b.category_id)?.name || "Unknown";
    const spent = transactions
      .filter((t) => t.category_id === b.category_id && t.type === "expense")
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    return {
      id: b.id,
      category: categoryName,
      spent,
      limit: b.amount || 0,
      color: colors[i % colors.length],
    };
  });

  const totalLimit = mappedBudgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = mappedBudgets.reduce((sum, b) => sum + b.spent, 0);
  const totalProgress = totalLimit > 0 ? Math.min(Math.round((totalSpent / totalLimit) * 100), 100) : 0;

  const renderBudgetItem = (budget) => {
    const progress = Math.min((budget.spent / budget.limit) * 100, 100);
    const isOver = budget.spent > budget.limit;

    return (
      <Card key={budget.id} className="mb-6 border border-slate-700 bg-slate-800/80">
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center">
            <View
              className="w-10 h-10 rounded-xl justify-center items-center mr-3"
              style={{ backgroundColor: `${budget.color}20` }}
            >
              <MaterialCommunityIcons name="wallet-outline" size={24} color={budget.color} />
            </View>
            <Text className="text-white font-bold text-lg">{budget.category}</Text>
          </View>
          <TouchableOpacity>
            <MaterialCommunityIcons name="dots-horizontal" size={24} color="#64748b" />
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-between mb-2">
          <Text className="text-slate-400 font-medium">Spent: LKR {budget.spent.toLocaleString()}</Text>
          <Text className={`${isOver ? "text-danger" : "text-slate-400"} font-black`}>
            LKR {budget.limit.toLocaleString()}
          </Text>
        </View>

        <View className="w-full h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
          <View
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              backgroundColor: isOver ? "#ef4444" : budget.color,
            }}
          />
        </View>

        <View className="flex-row justify-between">
          <Text className="text-slate-500 text-xs">
            {isOver ? "Limit exceeded!" : `${Math.round(100 - progress)}% remaining`}
          </Text>
          {isOver && (
            <MaterialCommunityIcons name="alert-circle" size={14} color="#ef4444" />
          )}
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-6 pt-4">
        <View className="flex-row justify-between items-center mb-8">
          <Text className="text-white text-3xl font-black">Budgets</Text>
          <TouchableOpacity className="w-10 h-10 bg-primary/20 rounded-full justify-center items-center">
            <MaterialCommunityIcons name="plus" size={24} color="#06b6d4" />
          </TouchableOpacity>
        </View>

        {/* Overview Card */}
        <Card className="mb-8 bg-slate-800/50 border border-slate-700">
          <View className="items-center py-4">
            <Text className="text-slate-400 text-sm font-semibold uppercase tracking-widest mb-2">
              Total Budget Utilization
            </Text>
            <Text className="text-white text-4xl font-black mb-4">{totalProgress}%</Text>
            <View className="w-2/3 h-1 bg-slate-700 rounded-full overflow-hidden">
              <View className="h-full bg-primary" style={{ width: `${totalProgress}%` }} />
            </View>
            <Text className="text-slate-500 text-xs mt-4">
              LKR {totalSpent.toLocaleString()} spent of LKR {totalLimit.toLocaleString()} total limit
            </Text>
          </View>
        </Card>

        {/* Budget List */}
        <View className="mb-10">
          <Text className="text-slate-400 text-sm font-semibold uppercase tracking-widest mb-6">
            Active Budgets
          </Text>
          {mappedBudgets.length > 0 ? (
            mappedBudgets.map(renderBudgetItem)
          ) : (
            <Text className="text-slate-500 text-center py-4">No active budgets.</Text>
          )}
        </View>

        <Button
          title="Create New Budget"
          variant="outline"
          className="mb-12 border-slate-700 h-16"
          iconBefore={<MaterialCommunityIcons name="plus-circle-outline" size={24} color="#06b6d4" />}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default BudgetScreen;
