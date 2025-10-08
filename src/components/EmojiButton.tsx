import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, StyleSheet, TouchableOpacity } from "react-native";
import { useGameStore } from "../store/gameStore";

interface EmojiButtonProps {
  onPress?: () => void;
}

export const EmojiButton: React.FC<EmojiButtonProps> = ({ onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { addEmoji, emojiTiers, currentTier } = useGameStore();

  const handlePress = () => {
    // Haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Add emoji
    addEmoji();

    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onPress?.();
  };

  const currentEmoji = emojiTiers[currentTier]?.emoji || "🐱";

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <Animated.Text
        style={[styles.emoji, { transform: [{ scale: scaleAnim }] }]}
      >
        {currentEmoji}
      </Animated.Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emoji: {
    fontSize: 120,
    textAlign: "center",
  },
});
