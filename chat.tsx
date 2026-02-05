import {
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useState, useEffect, useRef } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatScreen() {
  const router = useRouter();
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "👋 Hello! I'm Satoru, your AI assistant powered by Google Gemini. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    // Simulate AI response (in production, call Gemini API)
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I received your message: "${inputText}". This is a demo response. In production, this would be powered by Google Gemini API for intelligent, context-aware responses.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleClearHistory = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMessages([
      {
        id: "1",
        role: "assistant",
        content:
          "👋 Chat history cleared! How can I help you today?",
        timestamp: new Date(),
      },
    ]);
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  return (
    <ScreenContainer className="bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 flex-col">
          {/* Header */}
          <View className="px-6 py-4 border-b border-border flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <Pressable onPress={() => router.back()}>
                <Text className="text-2xl">←</Text>
              </Pressable>
              <View>
                <Text className="text-xl font-bold text-foreground">
                  AI Chat
                </Text>
                <Text className="text-xs text-muted">Powered by Gemini</Text>
              </View>
            </View>
            <Pressable
              onPress={handleClearHistory}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-xl">🗑️</Text>
            </Pressable>
          </View>

          {/* Messages */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1 px-4 py-4"
            contentContainerStyle={{ gap: 12 }}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((message) => (
              <View
                key={message.id}
                className={`flex-row ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <View
                  className={`max-w-xs rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-primary"
                      : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`text-base ${
                      message.role === "user"
                        ? "text-white"
                        : "text-foreground"
                    }`}
                  >
                    {message.content}
                  </Text>
                  <Text
                    className={`text-xs mt-1 ${
                      message.role === "user"
                        ? "text-white opacity-70"
                        : "text-muted"
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              </View>
            ))}

            {isLoading && (
              <View className="flex-row justify-start">
                <View className="bg-surface border border-border rounded-2xl px-4 py-3">
                  <ActivityIndicator
                    size="small"
                    color={colors.primary}
                  />
                </View>
              </View>
            )}
          </ScrollView>

          {/* Input Area */}
          <View className="px-4 py-4 border-t border-border gap-3">
            <View className="flex-row items-center gap-3 bg-surface rounded-full px-4 py-2 border border-border">
              <TextInput
                placeholder="Type your message..."
                placeholderTextColor={colors.muted}
                value={inputText}
                onChangeText={setInputText}
                editable={!isLoading}
                multiline
                maxLength={500}
                className="flex-1 text-base text-foreground"
                style={{ maxHeight: 100 }}
              />
              <Pressable
                onPress={handleSendMessage}
                disabled={isLoading || !inputText.trim()}
                style={({ pressed }) => [
                  {
                    opacity: isLoading || !inputText.trim() ? 0.5 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text className="text-xl">📤</Text>
              </Pressable>
            </View>
            <Text className="text-xs text-muted text-center">
              {inputText.length}/500 characters
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
