import {
  ScrollView,
  Text,
  View,
  Pressable,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useState } from "react";

interface GameSession {
  id: string;
  question: string;
  options: string[];
  currentQuestion: number;
  totalQuestions: number;
  score: number;
  answered: boolean;
}

interface Game {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  highScore: number;
}

export default function GamesScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const games: Game[] = [
    {
      id: "akinator",
      title: "Akinator",
      description: "Think of a character, let AI guess it",
      icon: "🔮",
      color: "#0a7ea4",
      highScore: 42,
    },
    {
      id: "quiz",
      title: "Quiz Master",
      description: "Answer multiple choice questions",
      icon: "❓",
      color: "#4ECDC4",
      highScore: 95,
    },
    {
      id: "trivia",
      title: "Trivia Challenge",
      description: "Test your knowledge",
      icon: "🧠",
      color: "#FF6B6B",
      highScore: 87,
    },
  ];

  const startGame = (gameId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedGame(gameId);
    setIsLoading(true);

    // Simulate loading game
    setTimeout(() => {
      setGameSession({
        id: gameId,
        question: "What is the capital of France?",
        options: ["London", "Paris", "Berlin", "Madrid"],
        currentQuestion: 1,
        totalQuestions: 10,
        score: 0,
        answered: false,
      });
      setIsLoading(false);
    }, 800);
  };

  const handleAnswer = (answer: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (gameSession) {
      const isCorrect = answer === "Paris"; // Demo logic
      const newScore = isCorrect ? gameSession.score + 10 : gameSession.score;

      if (gameSession.currentQuestion < gameSession.totalQuestions) {
        setTimeout(() => {
          setGameSession({
            ...gameSession,
            currentQuestion: gameSession.currentQuestion + 1,
            score: newScore,
            answered: false,
            question: "What is the largest planet in our solar system?",
            options: ["Mars", "Jupiter", "Saturn", "Neptune"],
          });
        }, 500);
      } else {
        // Game finished
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
    }
  };

  const endGame = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setGameSession(null);
    setSelectedGame(null);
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
              Games Hub
            </Text>
            <Text className="text-xs text-muted">Play & Earn Points</Text>
          </View>
        </View>

        {/* Games List */}
        <ScrollView
          className="flex-1 px-6 py-4"
          contentContainerStyle={{ gap: 16 }}
          showsVerticalScrollIndicator={false}
        >
          {games.map((game) => (
            <Pressable
              key={game.id}
              onPress={() => startGame(game.id)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-6 border border-border overflow-hidden">
                <View
                  className="absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 opacity-10"
                  style={{ backgroundColor: game.color }}
                />
                <View className="relative z-10 gap-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-4xl">{game.icon}</Text>
                    <View className="flex-row items-center gap-2 bg-primary px-3 py-1 rounded-full">
                      <Text className="text-xs text-white font-semibold">
                        High: {game.highScore}
                      </Text>
                    </View>
                  </View>
                  <View className="gap-1">
                    <Text className="text-lg font-bold text-foreground">
                      {game.title}
                    </Text>
                    <Text className="text-sm text-muted">
                      {game.description}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-2 mt-2">
                    <View className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: game.color,
                          width: "60%",
                        }}
                      />
                    </View>
                    <Text className="text-xs text-muted">Play →</Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ))}

          {/* Leaderboard Preview */}
          <View className="bg-surface rounded-2xl p-6 border border-border gap-4">
            <Text className="text-lg font-bold text-foreground">
              🏆 Top Players
            </Text>
            {[
              { rank: 1, name: "Ahmed", score: 450 },
              { rank: 2, name: "Fatima", score: 420 },
              { rank: 3, name: "Hassan", score: 380 },
            ].map((player) => (
              <View
                key={player.rank}
                className="flex-row items-center justify-between"
              >
                <View className="flex-row items-center gap-3">
                  <Text className="text-lg font-bold text-primary">
                    #{player.rank}
                  </Text>
                  <Text className="text-base font-medium text-foreground">
                    {player.name}
                  </Text>
                </View>
                <Text className="text-base font-bold text-primary">
                  {player.score}
                </Text>
              </View>
            ))}
          </View>

          <View className="h-8" />
        </ScrollView>
      </View>

      {/* Game Modal */}
      <Modal
        visible={!!gameSession}
        transparent
        animationType="slide"
        onRequestClose={endGame}
      >
        <View className="flex-1 bg-background">
          {isLoading ? (
            <View className="flex-1 items-center justify-center gap-4">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="text-base text-muted">Loading game...</Text>
            </View>
          ) : gameSession ? (
            <View className="flex-1 px-6 py-4">
              {/* Game Header */}
              <View className="flex-row items-center justify-between mb-6 mt-4">
                <View>
                  <Text className="text-sm text-muted">
                    Question {gameSession.currentQuestion}/
                    {gameSession.totalQuestions}
                  </Text>
                  <Text className="text-2xl font-bold text-foreground mt-1">
                    Score: {gameSession.score}
                  </Text>
                </View>
                <Pressable
                  onPress={endGame}
                  style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                >
                  <Text className="text-2xl">✕</Text>
                </Pressable>
              </View>

              {/* Progress Bar */}
              <View className="h-2 bg-border rounded-full overflow-hidden mb-8">
                <View
                  className="h-full bg-primary rounded-full"
                  style={{
                    width: `${(gameSession.currentQuestion / gameSession.totalQuestions) * 100}%`,
                  }}
                />
              </View>

              {/* Question */}
              <View className="bg-surface rounded-2xl p-6 border border-border mb-8">
                <Text className="text-xl font-bold text-foreground text-center">
                  {gameSession.question}
                </Text>
              </View>

              {/* Options */}
              <View className="gap-3 flex-1">
                {gameSession.options.map((option, index) => (
                  <Pressable
                    key={index}
                    onPress={() => handleAnswer(option)}
                    style={({ pressed }) => [
                      { opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <View className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between">
                      <Text className="text-base font-medium text-foreground flex-1">
                        {option}
                      </Text>
                      <View className="w-6 h-6 rounded-full border-2 border-primary" />
                    </View>
                  </Pressable>
                ))}
              </View>

              {/* End Game Button */}
              <Pressable
                onPress={endGame}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <View className="bg-error rounded-xl py-3 mt-4">
                  <Text className="text-white font-semibold text-center">
                    Exit Game
                  </Text>
                </View>
              </Pressable>
            </View>
          ) : null}
        </View>
      </Modal>
    </ScreenContainer>
  );
}
