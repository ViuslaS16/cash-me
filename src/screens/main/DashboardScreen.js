import React, { useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { fetchTransactions, fetchCategories } from "../../store/slices/transactionSlice";
import { fetchBudgets } from "../../store/slices/budgetSlice";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Card from "../../components/Card";
import Button from "../../components/Button";

const DashboardScreen = ({ navigation }) => {
  const { user } = useSelector((state) => state.auth);
  const { transactions, categories } = useSelector((state) => state.transactions);
  const { budgets } = useSelector((state) => state.budgets);
  const dispatch = useDispatch();

  useEffect(() => {
    if (user) {
      dispatch(fetchCategories());
      dispatch(fetchTransactions());
      dispatch(fetchBudgets());
    }
  }, [user, dispatch]);

  const monthlySalaryVal = user?.employmentStatus === "permanent" ? (Number(user?.monthlySalary) || 0) : 0;

  const incomeVal = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + (t.amount || 0), 0) + monthlySalaryVal;
    
  const expenseVal = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + (t.amount || 0), 0);
    
  const balanceVal = incomeVal - expenseVal;

  const balance = balanceVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const income = incomeVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const expense = expenseVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const renderBudgetOverview = () => {
    if (!budgets || budgets.length === 0) {
      return (
        <Card className="bg-slate-800/80 p-5 items-center">
          <Text className="text-slate-400">No budgets set. Add one to track spending!</Text>
        </Card>
      );
    }
    const firstBudget = budgets[0];
    const categoryName = categories.find(c => c.id === firstBudget.category_id)?.name || "Category";
    const spentInCat = transactions
      .filter(t => t.category_id === firstBudget.category_id && t.type === "expense")
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    const target = firstBudget.amount || 0;
    const progress = target > 0 ? Math.min((spentInCat / target) * 100, 100) : 0;
    
    return (
      <Card className="bg-slate-800/80">
        <View className="flex-row justify-between mb-2">
          <Text className="text-white font-bold">{categoryName}</Text>
          <Text className="text-slate-400">{Math.round(progress)}% Used</Text>
        </View>
        <View className="w-full h-2 bg-slate-700 rounded-full mb-2 overflow-hidden">
          <View className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
        </View>
        <Text className="text-slate-400 text-xs">LKR {spentInCat.toLocaleString()} / LKR {target.toLocaleString()}</Text>
      </Card>
    );
  };

  const renderTransactionItem = ({ item }) => (
    <View className="flex-row items-center bg-slate-800/50 p-4 rounded-xl mb-3 border border-slate-700/50">
      <View className="w-12 h-12 bg-slate-700 rounded-lg justify-center items-center">
        <Text className="text-xl">{item.icon || "✨"}</Text>
      </View>
      <View className="flex-1 ml-4">
        <Text className="text-white font-bold text-base">{item.merchant || item.category}</Text>
        <Text className="text-slate-400 text-xs">{item.date}</Text>
      </View>
      <Text
        className={`font-black text-base ${
          item.type === "expense" ? "text-danger" : "text-emerald-500"
        }`}
      >
        {item.type === "expense" ? "-" : "+"}
        {item.amount.toLocaleString()}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-6">
        {/* Header */}
        <View className="flex-row justify-between items-center py-6">
          <View>
            <Text className="text-slate-400 text-base">Welcome back,</Text>
            <Text className="text-white text-3xl font-black">{user?.name || "Savin"}</Text>
          </View>
          <TouchableOpacity 
            onPress={() => navigation.navigate("Profile")}
            className="w-12 h-12 rounded-full border-2 border-primary bg-slate-800 justify-center items-center overflow-hidden"
          >
            <MaterialCommunityIcons name="account" size={30} color="#06b6d4" />
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <Card className="mb-8 bg-primary/10 border border-primary/20">
          <Text className="text-slate-300 text-sm font-semibold uppercase tracking-widest mb-2">
            Total Balance
          </Text>
          <Text className="text-white text-4xl font-black mb-6">
            LKR {balance}
          </Text>
          <View className="flex-row justify-between pt-4 border-t border-slate-700/50">
            <View>
              <View className="flex-row items-center mb-1">
                <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                <Text className="text-slate-400 text-xs font-semibold uppercase">Income</Text>
              </View>
              <Text className="text-white font-black">LKR {income}</Text>
            </View>
            <View>
              <View className="flex-row items-center mb-1">
                <View className="w-2 h-2 rounded-full bg-danger mr-2" />
                <Text className="text-slate-400 text-xs font-semibold uppercase">Expense</Text>
              </View>
              <Text className="text-white font-black">LKR {expense}</Text>
            </View>
          </View>
        </Card>

        {/* Quick Actions */}
        <View className="flex-row justify-between mb-8">
          <TouchableOpacity 
            onPress={() => navigation.navigate("ScanReceipt")}
            className="flex-1 bg-slate-800 rounded-3xl p-4 mr-2 items-center border border-slate-700/50"
          >
            <View className="w-12 h-12 bg-primary/20 rounded-2xl justify-center items-center mb-2">
              <MaterialCommunityIcons name="camera-outline" size={30} color="#06b6d4" />
            </View>
            <Text className="text-white font-bold">Scan</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => navigation.navigate("AddTransaction")}
            className="flex-1 bg-slate-800 rounded-3xl p-4 mx-2 items-center border border-slate-700/50"
          >
            <View className="w-12 h-12 bg-secondary/20 rounded-2xl justify-center items-center mb-2">
              <MaterialCommunityIcons name="plus" size={30} color="#ec4899" />
            </View>
            <Text className="text-white font-bold">Add</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => navigation.navigate("Analytics")}
            className="flex-1 bg-slate-800 rounded-3xl p-4 ml-2 items-center border border-slate-700/50"
          >
            <View className="w-12 h-12 bg-emerald-500/20 rounded-2xl justify-center items-center mb-2">
              <MaterialCommunityIcons name="chart-arc" size={30} color="#10b981" />
            </View>
            <Text className="text-white font-bold">Stats</Text>
          </TouchableOpacity>
        </View>

        {/* AI Advisor Card */}
        <TouchableOpacity 
          onPress={() => navigation.navigate("AI")}
          className="mb-8"
        >
          <Card className="bg-slate-800 border-2 border-primary/30 flex-row items-center p-5">
            <View className="w-12 h-12 bg-primary/20 rounded-2xl justify-center items-center mr-4">
              <MaterialCommunityIcons name="robot" size={30} color="#06b6d4" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-black text-lg">AI Budget Advisor</Text>
              <Text className="text-slate-400 text-xs">"You can save LKR 5,000 this month..."</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#64748b" />
          </Card>
        </TouchableOpacity>

        {/* Budget Progress */}
        <View className="mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-xl font-black">Budget Overview</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Budget")}>
              <Text className="text-primary font-bold">View All</Text>
            </TouchableOpacity>
          </View>
          {renderBudgetOverview()}
        </View>

        {/* Recent Transactions */}
        <View className="mb-10">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-xl font-black">Recent Activity</Text>
            <TouchableOpacity>
              <Text className="text-primary font-bold">See All</Text>
            </TouchableOpacity>
          </View>
          {transactions.length > 0 ? (
            transactions.slice(0, 5).map((item, index) => (
              <View key={index}>{renderTransactionItem({ item })}</View>
            ))
          ) : (
            <View className="items-center py-10">
              <MaterialCommunityIcons name="receipt" size={60} color="#1e293b" />
              <Text className="text-slate-500 mt-4 text-center">
                No transactions yet.{"\n"}Scan a receipt to get started!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DashboardScreen;
