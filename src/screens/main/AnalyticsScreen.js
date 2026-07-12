import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  TouchableOpacity} from "react-native";
import { PieChart, LineChart } from "react-native-chart-kit";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import Card from "../../components/Card";

const { width } = Dimensions.get("window");

const AnalyticsScreen = () => {
  const [period, setPeriod] = useState("Month");

  const chartConfig = {
    backgroundGradientFrom: "#0f172a",
    backgroundGradientTo: "#1e293b",
    color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
  };

  const { transactions } = useSelector((state) => state.transactions);

  const expenses = transactions.filter((t) => {
    if (t.type !== "expense") return false;
    
    const txDate = new Date(t.date);
    const now = new Date();
    
    if (period === "Week") {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return txDate >= oneWeekAgo;
    } else if (period === "Month") {
      return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
    } else if (period === "Year") {
      return txDate.getFullYear() === now.getFullYear();
    }
    return true;
  });
  const totalSpending = expenses.reduce((sum, t) => sum + (t.amount || 0), 0);

  // Simple aggregation for pie chart and top categories
  const categoryTotals = {};
  expenses.forEach((t) => {
    const cat = t.category || "Other";
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (t.amount || 0);
  });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const colors = ["#06b6d4", "#ec4899", "#10b981", "#f59e0b", "#6366f1"];
  
  const pieData = sortedCategories.map((c, i) => ({
    name: c.name,
    population: c.amount,
    color: colors[i % colors.length],
    legendFontColor: "#94a3b8",
    legendFontSize: 12,
  }));

  const lineChartData = [0, 0, 0, 0, 0, 0, 0];
  if (expenses.length > 0) {
    expenses.forEach(tx => {
      const d = new Date(tx.date);
      const dayIndex = (d.getDay() + 6) % 7; // Map so Monday=0, Sunday=6
      lineChartData[dayIndex] += tx.amount || 0;
    });
  }

  // react-native-chart-kit crashes if max == min. Add a tiny offset to prevent divide-by-zero.
  if (Math.max(...lineChartData) === Math.min(...lineChartData)) {
    lineChartData[0] += 0.0001;
  }

  const lineData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        data: lineChartData,
        color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  const renderTopCategory = ({ name, amount, perc, color }) => (
    <View key={name} className="flex-row items-center mb-4">
      <View className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: color }} />
      <Text className="flex-1 text-white font-medium">{name}</Text>
      <View className="items-end">
        <Text className="text-white font-black">LKR {amount.toLocaleString()}</Text>
        <Text className="text-slate-500 text-[10px]">{perc}% of total</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-6 pt-4">
        <Text className="text-white text-3xl font-black mb-8">Analytics</Text>

        {/* Period Selector */}
        <View className="flex-row bg-slate-800 p-1 rounded-2xl mb-8">
          {["Week", "Month", "Year"].map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPeriod(p)}
              className={`flex-1 py-3 items-center rounded-xl ${
                period === p ? "bg-slate-700 shadow-lg" : ""
              }`}
            >
              <Text
                className={`font-bold ${
                  period === p ? "text-primary" : "text-slate-400"
                }`}
              >
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Total Spending Overview */}
        <Card className="mb-8 border border-slate-700">
          <Text className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1">
            Total Spending
          </Text>
          <Text className="text-white text-3xl font-black mb-4">LKR {totalSpending.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
        </Card>

        {/* Spending Trend Chart */}
        <Text className="text-white text-xl font-black mb-4">Spending Trend</Text>
        <Card className="mb-8 p-0 overflow-hidden border border-slate-700 bg-slate-800/50 min-h-[220px] justify-center">
          {totalSpending > 0 ? (
            <LineChart
              data={lineData}
              width={width - 48}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 16,
              }}
            />
          ) : (
            <Text className="text-slate-500 text-center">No trend data for this period.</Text>
          )}
        </Card>

        {/* Category Breakdown Chart */}
        <Text className="text-white text-xl font-black mb-4">Category Breakdown</Text>
        <Card className="mb-8 items-center border border-slate-700 justify-center min-h-[200px]">
          {pieData.length > 0 ? (
            <PieChart
              data={pieData}
              width={width - 80}
              height={200}
              chartConfig={chartConfig}
              accessor={"population"}
              backgroundColor={"transparent"}
              paddingLeft={"0"}
              center={[10, 0]}
              absolute
            />
          ) : (
            <Text className="text-slate-500">No category data for this period.</Text>
          )}
        </Card>

        {/* Top Spending Categories List */}
        <Text className="text-white text-xl font-black mb-4">Top Categories</Text>
        <Card className="mb-12 border border-slate-700">
          {sortedCategories.length > 0 ? (
            sortedCategories.slice(0, 5).map((c, i) =>
              renderTopCategory({
                name: c.name,
                amount: c.amount,
                perc: totalSpending > 0 ? Math.round((c.amount / totalSpending) * 100) : 0,
                color: colors[i % colors.length],
              })
            )
          ) : (
            <Text className="text-slate-500 text-center py-4">No spending data yet.</Text>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AnalyticsScreen;
