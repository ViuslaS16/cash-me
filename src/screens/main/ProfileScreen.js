import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector, useDispatch } from "react-redux";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as Print from "expo-print";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { localLogout } from "../../store/slices/authSlice";

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { transactions, categories } = useSelector((state) => state.transactions);
  
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(true);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);
  const [format, setFormat] = useState("pdf"); // "csv" or "pdf"
  const [timeframe, setTimeframe] = useState("monthly"); // "weekly" or "monthly" or "yearly"
  const [exporting, setExporting] = useState(false);

  const getFilteredTransactions = (range) => {
    const now = new Date();
    const cutoff = new Date();
    
    if (range === "weekly") {
      cutoff.setDate(now.getDate() - 7);
    } else if (range === "monthly") {
      cutoff.setDate(now.getDate() - 30);
    } else if (range === "yearly") {
      cutoff.setDate(now.getDate() - 365);
    }
    
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate >= cutoff && tDate <= now;
    });
  };

  const getNextReportNo = async () => {
    try {
      const key = `report_no_counter_${user?.id || "global"}`;
      const storedVal = await AsyncStorage.getItem(key);
      let counter = storedVal ? parseInt(storedVal, 10) : 0;
      counter += 1;
      await AsyncStorage.setItem(key, counter.toString());
      return counter;
    } catch (e) {
      return 1;
    }
  };

  const generateAndShareCSV = async (list, filename) => {
    let csvContent = "Date,Title,Type,Category,Amount (LKR)\n";
    
    for (const t of list) {
      const categoryName = categories.find(c => c.id === t.categoryId)?.name || "Other";
      const dateStr = new Date(t.date).toLocaleDateString();
      const cleanTitle = t.title.replace(/"/g, '""');
      csvContent += `${dateStr},"${cleanTitle}",${t.type},"${categoryName}",${t.amount}\n`;
    }
    
    const fileUri = `${FileSystem.documentDirectory}${filename}.csv`;
    await FileSystem.writeAsStringAsync(fileUri, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    
    await Sharing.shareAsync(fileUri, {
      mimeType: "text/csv",
      dialogTitle: `Export CashSave ${timeframe} Financial Report`,
      UTI: "public.comma-separated-values-text"
    });
  };

  const generateAndSharePDF = async (list, filename) => {
    const categoryName = (catId) => categories.find(c => c.id === catId)?.name || "Other";
    const dateStr = (date) => new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    
    // Aggregated Summaries
    const incomeSum = list.filter(t => t.type === "income").reduce((sum, t) => sum + (t.amount || 0), 0);
    const expenseSum = list.filter(t => t.type === "expense").reduce((sum, t) => sum + (t.amount || 0), 0);
    
    // Factor in monthly salary dynamically if permanent employee
    let salaryAdd = 0;
    if (user?.employmentStatus === "permanent") {
      const monthlySalary = Number(user?.monthlySalary) || 0;
      if (timeframe === "weekly") {
        salaryAdd = Math.round((monthlySalary / 30) * 7);
      } else if (timeframe === "monthly") {
        salaryAdd = monthlySalary;
      } else if (timeframe === "yearly") {
        salaryAdd = monthlySalary * 12;
      }
    }
    
    const finalIncome = incomeSum + salaryAdd;
    const netBalance = finalIncome - expenseSum;
    
    const rowsHtml = list.map(t => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 12px; font-size: 14px; color: #334155;">${dateStr(t.date)}</td>
        <td style="padding: 12px; font-size: 14px; font-weight: 600; color: #1e293b;">${t.title}</td>
        <td style="padding: 12px; font-size: 14px; color: #475569;">${categoryName(t.categoryId)}</td>
        <td style="padding: 12px; font-size: 14px; font-weight: bold; color: ${t.type === 'income' ? '#10b981' : '#f59e0b'}; text-transform: uppercase;">
          ${t.type}
        </td>
        <td style="padding: 12px; font-size: 14px; font-weight: bold; text-align: right; color: #1e293b;">
          LKR ${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </td>
      </tr>
    `).join("");

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>CashSave Report</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1e293b; background: #ffffff; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #06b6d4; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 28px; font-weight: 900; color: #06b6d4; margin: 0; }
            .subtitle { font-size: 14px; color: #64748b; margin-top: 5px; }
            .summary-container { display: flex; gap: 20px; margin-bottom: 40px; }
            .card { flex: 1; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; background: #f8fafc; }
            .card-title { font-size: 12px; font-weight: bold; text-transform: uppercase; color: #64748b; margin-bottom: 8px; }
            .card-value { font-size: 20px; font-weight: 800; }
            .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .th { background: #f1f5f9; padding: 12px; font-size: 12px; font-weight: bold; text-transform: uppercase; color: #475569; text-align: left; border-bottom: 2px solid #e2e8f0; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">CashSave</h1>
              <p class="subtitle">Financial Report — ${timeframe.toUpperCase()}</p>
            </div>
            <div style="text-align: right;">
              <p style="font-weight: bold; margin: 0;">${user?.name || "User"}</p>
              <p style="font-size: 12px; color: #64748b; margin: 0;">${user?.email}</p>
            </div>
          </div>
          
          <div class="summary-container">
            <div class="card">
              <div class="card-title">Total Income</div>
              <div class="card-value" style="color: #10b981;">LKR ${finalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              ${salaryAdd > 0 ? `<div style="font-size: 10px; color: #64748b; margin-top: 5px;">(Includes LKR ${salaryAdd.toLocaleString()} base salary)</div>` : ''}
            </div>
            <div class="card">
              <div class="card-title">Total Expenses</div>
              <div class="card-value" style="color: #ef4444;">LKR ${expenseSum.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
            </div>
            <div class="card" style="background: #ecfeff; border-color: #a5f3fc;">
              <div class="card-title" style="color: #0891b2;">Net Savings</div>
              <div class="card-value" style="color: #0369a1;">LKR ${netBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
            </div>
          </div>

          <h2 style="font-size: 18px; font-weight: 800; margin-bottom: 15px;">Transaction History</h2>
          <table class="table">
            <thead>
              <tr>
                <th class="th">Date</th>
                <th class="th">Title</th>
                <th class="th">Category</th>
                <th class="th">Type</th>
                <th class="th" style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          
          <div class="footer">
            <p>Generated by CashSave App on ${new Date().toLocaleDateString()} — Offline Local Storage</p>
          </div>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html: htmlContent });
    const destUri = `${FileSystem.documentDirectory}${filename}.pdf`;
    
    // Move to custom named file so that iOS/Android displays the correct file name on share panel
    await FileSystem.moveAsync({
      from: uri,
      to: destUri
    });

    await Sharing.shareAsync(destUri, {
      mimeType: "application/pdf",
      dialogTitle: `Export CashSave ${timeframe} PDF Report`,
      UTI: "com.adobe.pdf"
    });
  };

  const handleExport = async () => {
    const list = getFilteredTransactions(timeframe);
    if (list.length === 0 && (user?.employmentStatus !== "permanent" || timeframe === "weekly")) {
      // Bypasses if no records exist and there's no dynamic permanent employee income
      Alert.alert("No Data", `There are no transactions recorded in the selected ${timeframe} timeframe.`);
      return;
    }
    
    setExporting(true);
    try {
      const reportNo = await getNextReportNo();
      const sanitizedName = (user?.name || "user").trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
      const dateStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      const filename = `${sanitizedName}_${dateStr}_${reportNo}`;

      if (format === "csv") {
        await generateAndShareCSV(list, filename);
      } else {
        await generateAndSharePDF(list, filename);
      }
      setIsExportModalVisible(false);
    } catch (error) {
      Alert.alert("Export Error", error.message || "Failed to generate report.");
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => dispatch(localLogout()), style: "destructive" },
    ]);
  };

  const renderSettingItem = ({ icon, title, value, onPress, isSwitch, switchValue, onSwitchChange }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={isSwitch}
      className="flex-row items-center py-4 border-b border-slate-800"
    >
      <View className="w-10 h-10 bg-slate-800 rounded-full justify-center items-center mr-4">
        <MaterialCommunityIcons name={icon} size={22} color="#94a3b8" />
      </View>
      <Text className="flex-1 text-white font-medium text-base">{title}</Text>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: "#1e293b", true: "#06b6d4" }}
          thumbColor="#ffffff"
        />
      ) : (
        <View className="flex-row items-center">
          {value && <Text className="text-slate-500 mr-2">{value}</Text>}
          <MaterialCommunityIcons name="chevron-right" size={20} color="#64748b" />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-6 pt-4">
        {/* Profile Header */}
        <View className="items-center mb-8">
          <View className="w-24 h-24 rounded-full border-4 border-primary bg-slate-800 justify-center items-center overflow-hidden mb-4">
            <MaterialCommunityIcons name="account" size={70} color="#06b6d4" />
          </View>
          <Text className="text-white text-2xl font-black">{user?.name || "Savin"}</Text>
          <Text className="text-slate-400 font-medium">{user?.email || "savin@example.com"}</Text>
          
          <TouchableOpacity className="mt-4 bg-slate-800 px-6 py-2 rounded-full border border-slate-700">
            <Text className="text-primary font-bold">Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Account Settings */}
        <View className="mb-8">
          <Text className="text-slate-400 text-sm font-semibold uppercase tracking-widest mb-4 ml-1">
            Account
          </Text>
          <Card className="bg-slate-900/50 p-0 border border-slate-800">
            <View className="px-4">
              {renderSettingItem({
                icon: "shield-lock-outline",
                title: "Biometric Security",
                isSwitch: true,
                switchValue: isBiometricEnabled,
                onSwitchChange: setIsBiometricEnabled,
              })}
              {renderSettingItem({
                icon: "briefcase-outline",
                title: "Employment Status",
                value: user?.employmentStatus === "permanent" ? "Permanent" : "Freelancer",
              })}
              {user?.employmentStatus === "permanent" && renderSettingItem({
                icon: "cash-multiple",
                title: "Monthly Salary",
                value: `LKR ${(Number(user?.monthlySalary) || 0).toLocaleString()}`,
              })}
              {renderSettingItem({
                icon: "google",
                title: "Google Account",
                value: "Connected",
              })}
              {renderSettingItem({
                icon: "bell-outline",
                title: "Notifications",
              })}
            </View>
          </Card>
        </View>

        {/* App Settings */}
        <View className="mb-8">
          <Text className="text-slate-400 text-sm font-semibold uppercase tracking-widest mb-4 ml-1">
            App Settings
          </Text>
          <Card className="bg-slate-900/50 p-0 border border-slate-800">
            <View className="px-4">
              {renderSettingItem({
                icon: "database-export-outline",
                title: "Export Data",
                onPress: () => setIsExportModalVisible(true),
              })}
              {renderSettingItem({
                icon: "palette-outline",
                title: "Appearance",
                value: "Dark",
              })}
              {renderSettingItem({
                icon: "help-circle-outline",
                title: "Help & Support",
              })}
            </View>
          </Card>
        </View>

        {/* Danger Zone */}
        <TouchableOpacity 
          onPress={handleLogout}
          className="flex-row items-center justify-center py-4 bg-slate-800 border border-slate-700 rounded-2xl mb-12"
        >
          <MaterialCommunityIcons name="logout" size={24} color="#ef4444" />
          <Text className="text-danger font-bold text-lg ml-2">Logout</Text>
        </TouchableOpacity>

        <View className="items-center mb-12">
          <Text className="text-slate-600 text-xs">CashSave v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Export Report Modal Overlay */}
      <Modal
        visible={isExportModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsExportModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-slate-900 border-t border-slate-800 rounded-t-[32px] p-6 pb-12">
            <View className="items-center mb-6">
              <View className="w-12 h-1 bg-slate-800 rounded-full mb-4" />
              <Text className="text-white text-xl font-black">Export Financial Report</Text>
              <Text className="text-slate-400 text-sm mt-1 text-center">
                Generate and share a breakdown of your finances
              </Text>
            </View>

            {/* Format Selector */}
            <Text className="text-slate-400 font-semibold mb-2 ml-1 text-sm">Select Format</Text>
            <View className="flex-row bg-slate-950/50 rounded-2xl p-1 border border-slate-800 mb-6">
              <TouchableOpacity
                onPress={() => setFormat("pdf")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  format === "pdf" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  format === "pdf" ? "text-slate-950" : "text-slate-400"
                }`}>
                  PDF Document
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFormat("csv")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  format === "csv" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  format === "csv" ? "text-slate-950" : "text-slate-400"
                }`}>
                  CSV Sheet
                </Text>
              </TouchableOpacity>
            </View>

            {/* Timeframe Selector */}
            <Text className="text-slate-400 font-semibold mb-2 ml-1 text-sm">Select Timeframe</Text>
            <View className="flex-row bg-slate-950/50 rounded-2xl p-1 border border-slate-800 mb-8">
              <TouchableOpacity
                onPress={() => setTimeframe("weekly")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  timeframe === "weekly" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  timeframe === "weekly" ? "text-slate-950" : "text-slate-400"
                }`}>
                  Weekly
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setTimeframe("monthly")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  timeframe === "monthly" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  timeframe === "monthly" ? "text-slate-950" : "text-slate-400"
                }`}>
                  Monthly
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setTimeframe("yearly")}
                className={`flex-1 py-3 rounded-xl items-center ${
                  timeframe === "yearly" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <Text className={`font-bold ${
                  timeframe === "yearly" ? "text-slate-950" : "text-slate-400"
                }`}>
                  Yearly
                </Text>
              </TouchableOpacity>
            </View>

            <Button
              title="Generate & Share"
              onPress={handleExport}
              loading={exporting}
              className="mb-4 h-14"
            />
            
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => setIsExportModalVisible(false)}
              className="border-slate-800 h-14"
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileScreen;
