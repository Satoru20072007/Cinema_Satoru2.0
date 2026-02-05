import {
  ScrollView,
  Text,
  View,
  Pressable,
  TextInput,
  Modal,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useState } from "react";

interface BroadcastMessage {
  id: string;
  content: string;
  recipientCount: number;
  sentAt: Date;
  status: "sent" | "pending" | "failed";
}

export default function BroadcastScreen() {
  const router = useRouter();
  const colors = useColors();
  const [messages, setMessages] = useState<BroadcastMessage[]>([
    {
      id: "1",
      content: "🎉 Welcome to Satoru Bot! Enjoy amazing features.",
      recipientCount: 2847,
      sentAt: new Date(Date.now() - 3600000),
      status: "sent",
    },
    {
      id: "2",
      content: "📢 New games available now! Play and win prizes.",
      recipientCount: 2801,
      sentAt: new Date(Date.now() - 7200000),
      status: "sent",
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [messageContent, setMessageContent] = useState("");
  const [selectedGroups, setSelectedGroups] = useState<string[]>([
    "all_users",
  ]);
  const [scheduleNow, setScheduleNow] = useState(true);

  const groups = [
    { id: "all_users", name: "All Users", count: 2847 },
    { id: "active_users", name: "Active Users (Last 7 days)", count: 1523 },
    { id: "game_players", name: "Game Players", count: 892 },
    { id: "premium_users", name: "Premium Users", count: 342 },
  ];

  const handleSendBroadcast = () => {
    if (!messageContent.trim() || selectedGroups.length === 0) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const totalRecipients = groups
      .filter((g) => selectedGroups.includes(g.id))
      .reduce((sum, g) => sum + g.count, 0);

    const newMessage: BroadcastMessage = {
      id: Date.now().toString(),
      content: messageContent,
      recipientCount: totalRecipients,
      sentAt: new Date(),
      status: scheduleNow ? "sent" : "pending",
    };

    setMessages((prev) => [newMessage, ...prev]);
    setMessageContent("");
    setSelectedGroups(["all_users"]);
    setScheduleNow(true);
    setShowModal(false);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const toggleGroup = (groupId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const getTotalRecipients = () => {
    return groups
      .filter((g) => selectedGroups.includes(g.id))
      .reduce((sum, g) => sum + g.count, 0);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 border-b border-border flex-row items-center gap-3">
          <Pressable onPress={() => router.back()}>
            <Text className="text-2xl">←</Text>
          </Pressable>
          <View>
            <Text className="text-xl font-bold text-foreground">
              Broadcast
            </Text>
            <Text className="text-xs text-muted">Send to All Users</Text>
          </View>
        </View>

        {/* Stats */}
        <View className="px-6 py-4 gap-3 border-b border-border">
          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface rounded-xl p-3 border border-border">
              <Text className="text-xs text-muted mb-1">Total Sent</Text>
              <Text className="text-2xl font-bold text-primary">
                {messages.filter((m) => m.status === "sent").length}
              </Text>
            </View>
            <View className="flex-1 bg-surface rounded-xl p-3 border border-border">
              <Text className="text-xs text-muted mb-1">Total Recipients</Text>
              <Text className="text-2xl font-bold text-interactive">
                {messages.reduce((sum, m) => sum + m.recipientCount, 0)}
              </Text>
            </View>
          </View>
        </View>

        {/* Messages History */}
        <ScrollView
          className="flex-1 px-6 py-4"
          contentContainerStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View className="flex-1 items-center justify-center py-12 gap-3">
              <Text className="text-4xl">📭</Text>
              <Text className="text-base font-semibold text-foreground">
                No Messages Sent
              </Text>
              <Text className="text-sm text-muted text-center">
                Send your first broadcast message to all users
              </Text>
            </View>
          ) : (
            messages.map((message) => (
              <View
                key={message.id}
                className="bg-surface rounded-2xl p-4 border border-border gap-3"
              >
                {/* Status Badge */}
                <View className="flex-row items-center justify-between">
                  <View
                    className={`px-3 py-1 rounded-full ${
                      message.status === "sent"
                        ? "bg-success"
                        : message.status === "pending"
                        ? "bg-warning"
                        : "bg-error"
                    } bg-opacity-20`}
                  >
                    <Text
                      className={`text-xs font-semibold capitalize ${
                        message.status === "sent"
                          ? "text-success"
                          : message.status === "pending"
                          ? "text-warning"
                          : "text-error"
                      }`}
                    >
                      {message.status}
                    </Text>
                  </View>
                  <Text className="text-xs text-muted">
                    {formatDate(message.sentAt)}
                  </Text>
                </View>

                {/* Content */}
                <Text className="text-base text-foreground leading-relaxed">
                  {message.content}
                </Text>

                {/* Recipients */}
                <View className="flex-row items-center gap-2 pt-2 border-t border-border">
                  <Text className="text-lg">👥</Text>
                  <Text className="text-sm text-muted">
                    Sent to{" "}
                    <Text className="font-bold text-foreground">
                      {message.recipientCount.toLocaleString()}
                    </Text>{" "}
                    users
                  </Text>
                </View>
              </View>
            ))
          )}

          <View className="h-8" />
        </ScrollView>

        {/* Send Button */}
        <View className="px-6 py-4 border-t border-border">
          <Pressable
            onPress={() => setShowModal(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View className="bg-primary rounded-xl py-4">
              <Text className="text-white font-bold text-center text-base">
                📢 Send Broadcast
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Send Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-end">
          <View className="bg-background rounded-t-3xl p-6 gap-4 max-h-4/5">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xl font-bold text-foreground">
                Send Broadcast
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl">✕</Text>
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={{ gap: 16 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Message Content */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Message
                </Text>
                <TextInput
                  placeholder="Write your message..."
                  placeholderTextColor={colors.muted}
                  value={messageContent}
                  onChangeText={setMessageContent}
                  multiline
                  maxLength={500}
                  className="bg-surface border border-border rounded-xl p-4 text-base text-foreground"
                  style={{ minHeight: 100, maxHeight: 150 }}
                />
                <Text className="text-xs text-muted text-right">
                  {messageContent.length}/500
                </Text>
              </View>

              {/* Select Groups */}
              <View className="gap-3">
                <Text className="text-sm font-semibold text-foreground">
                  Send To
                </Text>
                {groups.map((group) => (
                  <Pressable
                    key={group.id}
                    onPress={() => toggleGroup(group.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View
                      className={`flex-row items-center justify-between p-3 rounded-lg border ${
                        selectedGroups.includes(group.id)
                          ? "bg-primary bg-opacity-10 border-primary"
                          : "bg-surface border-border"
                      }`}
                    >
                      <View className="flex-1">
                        <Text className="text-base font-medium text-foreground">
                          {group.name}
                        </Text>
                        <Text className="text-xs text-muted">
                          {group.count.toLocaleString()} users
                        </Text>
                      </View>
                      <View
                        className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                          selectedGroups.includes(group.id)
                            ? "bg-primary border-primary"
                            : "border-border"
                        }`}
                      >
                        {selectedGroups.includes(group.id) && (
                          <Text className="text-white text-xs">✓</Text>
                        )}
                      </View>
                    </View>
                  </Pressable>
                ))}
              </View>

              {/* Recipients Summary */}
              <View className="bg-primary bg-opacity-10 rounded-lg p-4 border border-primary">
                <Text className="text-xs text-muted mb-1">Total Recipients</Text>
                <Text className="text-2xl font-bold text-primary">
                  {getTotalRecipients().toLocaleString()}
                </Text>
              </View>

              {/* Send Now Toggle */}
              <View className="flex-row items-center justify-between bg-surface rounded-lg p-4 border border-border">
                <View className="gap-1">
                  <Text className="text-base font-semibold text-foreground">
                    Send Now
                  </Text>
                  <Text className="text-xs text-muted">
                    Or schedule for later
                  </Text>
                </View>
                <Switch
                  value={scheduleNow}
                  onValueChange={setScheduleNow}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-3 pt-2">
                <Pressable
                  onPress={() => setShowModal(false)}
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
                  onPress={handleSendBroadcast}
                  disabled={!messageContent.trim() || selectedGroups.length === 0}
                  style={({ pressed }) => [
                    {
                      opacity:
                        !messageContent.trim() || selectedGroups.length === 0
                          ? 0.5
                          : pressed
                          ? 0.7
                          : 1,
                    },
                  ]}
                  className="flex-1"
                >
                  <View className="bg-primary rounded-lg py-3">
                    <Text className="text-white font-semibold text-center">
                      Send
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
