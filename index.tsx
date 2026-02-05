import { ScrollView, Text, View, TouchableOpacity, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useState, useEffect } from "react";

interface QuickStat {
  label: string;
  value: string;
  color: string;
}

interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  color: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [stats, setStats] = useState<QuickStat[]>([
    { label: "Active Users", value: "2,847", color: "#0a7ea4" },
    { label: "Messages Sent", value: "15.2K", color: "#4ECDC4" },
    { label: "Games Played", value: "892", color: "#FF6B6B" },
  ]);

  const features: FeatureCard[] = [
    {
      id: "chat",
      title: "AI Chat",
      description: "Talk with Gemini AI",
      icon: "💬",
      route: "/chat",
      color: "#0a7ea4",
    },
    {
      id: "games",
      title: "Games",
      description: "Play interactive games",
      icon: "🎮",
      route: "/games",
      color: "#4ECDC4",
    },
    {
      id: "dashboard",
      title: "Dashboard",
      description: "View analytics",
      icon: "📊",
      route: "/dashboard",
      color: "#FF6B6B",
    },
    {
      id: "autopost",
      title: "Auto-Posting",
      description: "Schedule posts",
      icon: "⏰",
      route: "/autopost",
      color: "#F59E0B",
    },
    {
      id: "broadcast",
      title: "Broadcast",
      description: "Send messages",
      icon: "📢",
      route: "/broadcast",
      color: "#22C55E",
    },
    {
      id: "settings",
      title: "Settings",
      description: "Configure bot",
      icon: "⚙️",
      route: "/settings",
      color: "#8B5CF6",
    },
  ];

  const handleFeaturePress = (route: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(route as any);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        <View className="px-6 py-4 gap-8">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-4xl font-bold text-foreground">
              Satoru Bot
            </Text>
            <Text className="text-base text-muted">
              Premium Bot Management Platform
            </Text>
          </View>

          {/* Quick Stats */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">
              Quick Stats
            </Text>
            <View className="flex-row gap-3">
              {stats.map((stat, index) => (
                <View
                  key={index}
                  className="flex-1 bg-surface rounded-2xl p-4 border border-border"
                >
                  <Text className="text-xs text-muted mb-2">{stat.label}</Text>
                  <Text
                    className="text-xl font-bold"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Status Card */}
          <View className="bg-gradient-to-r from-primary to-interactive rounded-2xl p-6 border border-border overflow-hidden">
            <View className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16" />
            <View className="gap-3 relative z-10">
              <View className="flex-row items-center gap-2">
                <Text className="text-2xl">✅</Text>
                <Text className="text-lg font-semibold text-white">
                  Bot Status
                </Text>
              </View>
              <Text className="text-sm text-white opacity-90">
                Your bot is running smoothly and ready to serve
              </Text>
              <View className="flex-row items-center gap-2 mt-2">
                <View className="w-2 h-2 bg-green-400 rounded-full" />
                <Text className="text-xs text-white opacity-75">
                  Online • Last sync: 2 mins ago
                </Text>
              </View>
            </View>
          </View>

          {/* Feature Grid */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">
              Features
            </Text>
            <View className="gap-3">
              {features.map((feature, index) => (
                <Pressable
                  key={feature.id}
                  onPress={() => handleFeaturePress(feature.route)}
                  style={({ pressed }) => [
                    {
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <View className="bg-surface rounded-2xl p-4 border border-border flex-row items-center justify-between">
                    <View className="flex-row items-center gap-4 flex-1">
                      <View
                        className="w-12 h-12 rounded-xl items-center justify-center"
                        style={{ backgroundColor: feature.color + "20" }}
                      >
                        <Text className="text-2xl">{feature.icon}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          {feature.title}
                        </Text>
                        <Text className="text-xs text-muted">
                          {feature.description}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-xl text-muted">→</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Recent Activity */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">
              Recent Activity
            </Text>
            <View className="bg-surface rounded-2xl p-4 border border-border gap-3">
              <View className="flex-row items-center justify-between">
                <View className="gap-1">
                  <Text className="text-sm font-medium text-foreground">
                    User joined
                  </Text>
                  <Text className="text-xs text-muted">@john_doe</Text>
                </View>
                <Text className="text-xs text-muted">5m ago</Text>
              </View>
              <View className="h-px bg-border" />
              <View className="flex-row items-center justify-between">
                <View className="gap-1">
                  <Text className="text-sm font-medium text-foreground">
                    Game completed
                  </Text>
                  <Text className="text-xs text-muted">Akinator - 8/10</Text>
                </View>
                <Text className="text-xs text-muted">12m ago</Text>
              </View>
              <View className="h-px bg-border" />
              <View className="flex-row items-center justify-between">
                <View className="gap-1">
                  <Text className="text-sm font-medium text-foreground">
                    Post published
                  </Text>
                  <Text className="text-xs text-muted">Auto-post #42</Text>
                </View>
                <Text className="text-xs text-muted">28m ago</Text>
              </View>
            </View>
          </View>

          {/* Footer Spacing */}
          <View className="h-8" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
