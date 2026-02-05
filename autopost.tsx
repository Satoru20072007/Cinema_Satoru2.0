import {
  ScrollView,
  Text,
  View,
  Pressable,
  Modal,
  TextInput,
  Switch,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useState, useEffect } from "react";

interface ScheduledPost {
  id: string;
  content: string;
  scheduledTime: Date;
  isRecurring: boolean;
  status: "scheduled" | "posted" | "failed";
  timeRemaining?: string;
}

interface TimerState {
  hours: number;
  minutes: number;
  seconds: number;
}

export default function AutoPostScreen() {
  const router = useRouter();
  const colors = useColors();
  const [posts, setPosts] = useState<ScheduledPost[]>([
    {
      id: "1",
      content: "🎉 New feature released! Check it out now.",
      scheduledTime: new Date(Date.now() + 3600000),
      isRecurring: false,
      status: "scheduled",
    },
    {
      id: "2",
      content: "Daily tip: Stay hydrated! 💧",
      scheduledTime: new Date(Date.now() + 86400000),
      isRecurring: true,
      status: "scheduled",
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [timer, setTimer] = useState<TimerState>({ hours: 0, minutes: 30, seconds: 0 });
  const [globalTimer, setGlobalTimer] = useState<TimerState>({ hours: 0, minutes: 0, seconds: 0 });

  // Global countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setGlobalTimer((prev) => {
        let { hours, minutes, seconds } = prev;
        
        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        }
        
        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleCreatePost = () => {
    if (!newPostContent.trim()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const scheduledTime = new Date();
    scheduledTime.setHours(
      scheduledTime.getHours() + timer.hours,
      scheduledTime.getMinutes() + timer.minutes,
      scheduledTime.getSeconds() + timer.seconds
    );

    const newPost: ScheduledPost = {
      id: Date.now().toString(),
      content: newPostContent,
      scheduledTime,
      isRecurring,
      status: "scheduled",
    };

    setPosts((prev) => [...prev, newPost]);
    setNewPostContent("");
    setIsRecurring(false);
    setTimer({ hours: 0, minutes: 30, seconds: 0 });
    setShowModal(false);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDeletePost = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const calculateTimeRemaining = (scheduledTime: Date) => {
    const now = new Date();
    const diff = scheduledTime.getTime() - now.getTime();

    if (diff <= 0) return "Posted";

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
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
              Auto-Posting
            </Text>
            <Text className="text-xs text-muted">Schedule & Automate</Text>
          </View>
        </View>

        {/* Global Timer */}
        <View className="px-6 py-4 bg-gradient-to-r from-primary to-interactive rounded-none gap-3">
          <Text className="text-sm text-white opacity-90">Next Post In</Text>
          <View className="flex-row items-center justify-center gap-2">
            <View className="bg-white bg-opacity-20 rounded-lg px-3 py-2 min-w-12 items-center">
              <Text className="text-2xl font-bold text-white">
                {String(globalTimer.hours).padStart(2, "0")}
              </Text>
              <Text className="text-xs text-white opacity-75">h</Text>
            </View>
            <Text className="text-2xl font-bold text-white">:</Text>
            <View className="bg-white bg-opacity-20 rounded-lg px-3 py-2 min-w-12 items-center">
              <Text className="text-2xl font-bold text-white">
                {String(globalTimer.minutes).padStart(2, "0")}
              </Text>
              <Text className="text-xs text-white opacity-75">m</Text>
            </View>
            <Text className="text-2xl font-bold text-white">:</Text>
            <View className="bg-white bg-opacity-20 rounded-lg px-3 py-2 min-w-12 items-center">
              <Text className="text-2xl font-bold text-white">
                {String(globalTimer.seconds).padStart(2, "0")}
              </Text>
              <Text className="text-xs text-white opacity-75">s</Text>
            </View>
          </View>
        </View>

        {/* Posts List */}
        <ScrollView
          className="flex-1 px-6 py-4"
          contentContainerStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {posts.length === 0 ? (
            <View className="flex-1 items-center justify-center py-12 gap-3">
              <Text className="text-4xl">📭</Text>
              <Text className="text-base font-semibold text-foreground">
                No Scheduled Posts
              </Text>
              <Text className="text-sm text-muted text-center">
                Create your first scheduled post to get started
              </Text>
            </View>
          ) : (
            posts.map((post) => (
              <View
                key={post.id}
                className="bg-surface rounded-2xl p-4 border border-border gap-3"
              >
                {/* Status Badge */}
                <View className="flex-row items-center justify-between">
                  <View
                    className={`px-3 py-1 rounded-full ${
                      post.status === "scheduled"
                        ? "bg-primary"
                        : post.status === "posted"
                        ? "bg-success"
                        : "bg-error"
                    } bg-opacity-20`}
                  >
                    <Text
                      className={`text-xs font-semibold capitalize ${
                        post.status === "scheduled"
                          ? "text-primary"
                          : post.status === "posted"
                          ? "text-success"
                          : "text-error"
                      }`}
                    >
                      {post.status}
                    </Text>
                  </View>
                  {post.isRecurring && (
                    <Text className="text-xs bg-accent bg-opacity-20 text-accent px-2 py-1 rounded-full font-semibold">
                      Recurring
                    </Text>
                  )}
                </View>

                {/* Content */}
                <Text className="text-base text-foreground leading-relaxed">
                  {post.content}
                </Text>

                {/* Schedule Info */}
                <View className="gap-2 pt-2 border-t border-border">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-muted">Scheduled for</Text>
                    <Text className="text-sm font-semibold text-foreground">
                      {formatDate(post.scheduledTime)}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-muted">Time</Text>
                    <Text className="text-sm font-semibold text-foreground">
                      {formatTime(post.scheduledTime)}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-muted">Time Remaining</Text>
                    <Text className="text-sm font-bold text-primary">
                      {calculateTimeRemaining(post.scheduledTime)}
                    </Text>
                  </View>
                </View>

                {/* Actions */}
                <View className="flex-row gap-2 pt-2">
                  <Pressable
                    onPress={() => handleDeletePost(post.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    className="flex-1"
                  >
                    <View className="bg-error bg-opacity-20 rounded-lg py-2">
                      <Text className="text-error font-semibold text-center text-sm">
                        Delete
                      </Text>
                    </View>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    className="flex-1"
                  >
                    <View className="bg-primary rounded-lg py-2">
                      <Text className="text-white font-semibold text-center text-sm">
                        Edit
                      </Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            ))
          )}

          <View className="h-8" />
        </ScrollView>

        {/* Create Button */}
        <View className="px-6 py-4 border-t border-border">
          <Pressable
            onPress={() => setShowModal(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View className="bg-primary rounded-xl py-4">
              <Text className="text-white font-bold text-center text-base">
                ➕ New Scheduled Post
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Create Post Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-end">
          <View className="bg-background rounded-t-3xl p-6 gap-4">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xl font-bold text-foreground">
                New Scheduled Post
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl">✕</Text>
              </Pressable>
            </View>

            {/* Content Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Post Content
              </Text>
              <TextInput
                placeholder="What do you want to post?"
                placeholderTextColor={colors.muted}
                value={newPostContent}
                onChangeText={setNewPostContent}
                multiline
                maxLength={500}
                className="bg-surface border border-border rounded-xl p-4 text-base text-foreground"
                style={{ minHeight: 100, maxHeight: 150 }}
              />
              <Text className="text-xs text-muted text-right">
                {newPostContent.length}/500
              </Text>
            </View>

            {/* Schedule Time */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Schedule Time
              </Text>
              <View className="flex-row gap-2 items-center justify-center">
                <View className="flex-1 bg-surface border border-border rounded-lg p-3 items-center">
                  <Text className="text-xs text-muted mb-1">Hours</Text>
                  <TextInput
                    value={String(timer.hours)}
                    onChangeText={(val) =>
                      setTimer({ ...timer, hours: parseInt(val) || 0 })
                    }
                    keyboardType="number-pad"
                    maxLength={2}
                    className="text-2xl font-bold text-foreground text-center w-full"
                  />
                </View>
                <Text className="text-2xl font-bold text-foreground">:</Text>
                <View className="flex-1 bg-surface border border-border rounded-lg p-3 items-center">
                  <Text className="text-xs text-muted mb-1">Minutes</Text>
                  <TextInput
                    value={String(timer.minutes)}
                    onChangeText={(val) =>
                      setTimer({ ...timer, minutes: parseInt(val) || 0 })
                    }
                    keyboardType="number-pad"
                    maxLength={2}
                    className="text-2xl font-bold text-foreground text-center w-full"
                  />
                </View>
              </View>
            </View>

            {/* Recurring Toggle */}
            <View className="flex-row items-center justify-between bg-surface rounded-lg p-4 border border-border">
              <View className="gap-1">
                <Text className="text-base font-semibold text-foreground">
                  Recurring Post
                </Text>
                <Text className="text-xs text-muted">
                  Post daily at this time
                </Text>
              </View>
              <Switch
                value={isRecurring}
                onValueChange={setIsRecurring}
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
                onPress={handleCreatePost}
                disabled={!newPostContent.trim()}
                style={({ pressed }) => [
                  { opacity: !newPostContent.trim() ? 0.5 : pressed ? 0.7 : 1 },
                ]}
                className="flex-1"
              >
                <View className="bg-primary rounded-lg py-3">
                  <Text className="text-white font-semibold text-center">
                    Schedule Post
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
