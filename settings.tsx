import {
  ScrollView,
  Text,
  View,
  Pressable,
  TextInput,
  Switch,
  Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { useColorScheme } from "@/hooks/use-color-scheme";

interface Setting {
  id: string;
  label: string;
  description: string;
  type: "toggle" | "text" | "select";
  value: any;
}

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === "dark");
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKey, setApiKey] = useState("sk_live_••••••••••••••••");
  const [geminiKey, setGeminiKey] = useState("AIza••••••••••••••••");
  const [botToken, setBotToken] = useState("8099292521:AAG••••••••••••••••");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);

  const handleToggleDarkMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsDarkMode(!isDarkMode);
  };

  const handleCopyToClipboard = (text: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // In a real app, use react-native-clipboard
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const settingSections = [
    {
      title: "Display",
      settings: [
        {
          id: "dark_mode",
          label: "Dark Mode",
          description: "Use dark theme",
          type: "toggle" as const,
          value: isDarkMode,
        },
      ],
    },
    {
      title: "Notifications",
      settings: [
        {
          id: "notifications",
          label: "Enable Notifications",
          description: "Get alerts for important events",
          type: "toggle" as const,
          value: notificationsEnabled,
        },
      ],
    },
    {
      title: "Analytics",
      settings: [
        {
          id: "analytics",
          label: "Share Analytics",
          description: "Help improve the bot",
          type: "toggle" as const,
          value: analyticsEnabled,
        },
      ],
    },
  ];

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 border-b border-border flex-row items-center gap-3">
          <Pressable onPress={() => router.back()}>
            <Text className="text-2xl">←</Text>
          </Pressable>
          <View>
            <Text className="text-xl font-bold text-foreground">Settings</Text>
            <Text className="text-xs text-muted">Configure Your Bot</Text>
          </View>
        </View>

        {/* Content */}
        <ScrollView
          className="flex-1 px-6 py-4"
          contentContainerStyle={{ gap: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* API Configuration */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">
              🔑 API Configuration
            </Text>

            {/* Bot Token */}
            <View className="bg-surface rounded-2xl p-4 border border-border gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Telegram Bot Token
              </Text>
              <View className="flex-row items-center gap-2">
                <View className="flex-1 bg-background rounded-lg px-3 py-2 border border-border">
                  <Text className="text-sm text-muted font-mono">
                    {botToken}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleCopyToClipboard(botToken)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                >
                  <Text className="text-xl">📋</Text>
                </Pressable>
              </View>
              <Text className="text-xs text-muted">
                Keep this token secure and never share it
              </Text>
            </View>

            {/* Gemini API Key */}
            <View className="bg-surface rounded-2xl p-4 border border-border gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Google Gemini API Key
              </Text>
              <View className="flex-row items-center gap-2">
                <View className="flex-1 bg-background rounded-lg px-3 py-2 border border-border">
                  <Text className="text-sm text-muted font-mono">
                    {geminiKey}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleCopyToClipboard(geminiKey)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                >
                  <Text className="text-xl">📋</Text>
                </Pressable>
              </View>
              <Text className="text-xs text-muted">
                Get your free key at{" "}
                <Text className="text-primary font-semibold">
                  aistudio.google.com
                </Text>
              </Text>
            </View>

            {/* Edit Button */}
            <Pressable
              onPress={() => setShowApiModal(true)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-primary rounded-lg py-3">
                <Text className="text-white font-semibold text-center">
                  Edit API Keys
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Settings Sections */}
          {settingSections.map((section, index) => (
            <View key={index} className="gap-3">
              <Text className="text-lg font-bold text-foreground">
                {section.title}
              </Text>
              {section.settings.map((setting) => (
                <View
                  key={setting.id}
                  className="bg-surface rounded-2xl p-4 border border-border flex-row items-center justify-between"
                >
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">
                      {setting.label}
                    </Text>
                    <Text className="text-xs text-muted">
                      {setting.description}
                    </Text>
                  </View>
                  <Switch
                    value={setting.value}
                    onValueChange={() => {
                      Haptics.impactAsync(
                        Haptics.ImpactFeedbackStyle.Light
                      );
                      if (setting.id === "dark_mode") {
                        handleToggleDarkMode();
                      } else if (setting.id === "notifications") {
                        setNotificationsEnabled(!notificationsEnabled);
                      } else if (setting.id === "analytics") {
                        setAnalyticsEnabled(!analyticsEnabled);
                      }
                    }}
                    trackColor={{
                      false: colors.border,
                      true: colors.primary,
                    }}
                  />
                </View>
              ))}
            </View>
          ))}

          {/* About Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">About</Text>
            <View className="bg-surface rounded-2xl p-4 border border-border gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">App Version</Text>
                <Text className="text-sm font-semibold text-foreground">
                  1.0.0
                </Text>
              </View>
              <View className="h-px bg-border" />
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Build Number</Text>
                <Text className="text-sm font-semibold text-foreground">
                  2026.02.05
                </Text>
              </View>
              <View className="h-px bg-border" />
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Platform</Text>
                <Text className="text-sm font-semibold text-foreground">
                  React Native
                </Text>
              </View>
            </View>
          </View>

          {/* Support Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Support</Text>
            <Pressable
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-4 border border-border flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <Text className="text-2xl">📖</Text>
                  <View>
                    <Text className="text-base font-semibold text-foreground">
                      Documentation
                    </Text>
                    <Text className="text-xs text-muted">
                      Read the full guide
                    </Text>
                  </View>
                </View>
                <Text className="text-xl text-muted">→</Text>
              </View>
            </Pressable>
            <Pressable
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-4 border border-border flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <Text className="text-2xl">💬</Text>
                  <View>
                    <Text className="text-base font-semibold text-foreground">
                      Contact Support
                    </Text>
                    <Text className="text-xs text-muted">
                      Get help from our team
                    </Text>
                  </View>
                </View>
                <Text className="text-xl text-muted">→</Text>
              </View>
            </Pressable>
          </View>

          {/* Danger Zone */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-error">Danger Zone</Text>
            <Pressable
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-error bg-opacity-10 rounded-2xl p-4 border border-error">
                <Text className="text-error font-semibold text-center">
                  Reset All Settings
                </Text>
              </View>
            </Pressable>
          </View>

          <View className="h-8" />
        </ScrollView>
      </View>

      {/* Edit API Modal */}
      <Modal
        visible={showApiModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowApiModal(false)}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-end">
          <View className="bg-background rounded-t-3xl p-6 gap-4">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xl font-bold text-foreground">
                Edit API Keys
              </Text>
              <Pressable onPress={() => setShowApiModal(false)}>
                <Text className="text-2xl">✕</Text>
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={{ gap: 16 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Bot Token Input */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Telegram Bot Token
                </Text>
                <TextInput
                  placeholder="Enter your bot token"
                  placeholderTextColor={colors.muted}
                  value={botToken}
                  onChangeText={setBotToken}
                  secureTextEntry
                  className="bg-surface border border-border rounded-lg p-3 text-base text-foreground"
                />
              </View>

              {/* Gemini API Key Input */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Google Gemini API Key
                </Text>
                <TextInput
                  placeholder="Enter your Gemini API key"
                  placeholderTextColor={colors.muted}
                  value={geminiKey}
                  onChangeText={setGeminiKey}
                  secureTextEntry
                  className="bg-surface border border-border rounded-lg p-3 text-base text-foreground"
                />
                <Text className="text-xs text-muted">
                  Get free key at aistudio.google.com
                </Text>
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-3 pt-2">
                <Pressable
                  onPress={() => setShowApiModal(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  className="flex-1"
                >
                  <View className="bg-surface border border-border rounded-lg py-3">
                    <Text className="text-foreground font-semibold text-center">
                      Cancel
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success
                    );
                    setShowApiModal(false);
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  className="flex-1"
                >
                  <View className="bg-primary rounded-lg py-3">
                    <Text className="text-white font-semibold text-center">
                      Save
                    </Text>
                  </View>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
