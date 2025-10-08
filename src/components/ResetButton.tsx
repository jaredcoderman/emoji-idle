import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity } from "react-native";
import { useGameStore } from "../store/gameStore";

export const ResetButton: React.FC = () => {
  const { resetGame } = useGameStore();
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = () => {
    Alert.alert(
      "Reset Game",
      "Are you sure you want to reset your progress? This cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            setIsResetting(true);
            resetGame();
            setTimeout(() => setIsResetting(false), 1000);
          },
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, isResetting && styles.resetting]}
      onPress={handleReset}
      disabled={isResetting}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, isResetting && styles.textResetting]}>
        {isResetting ? "Resetting..." : "Reset Game"}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ff6b6b",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 8,
    alignItems: "center",
  },
  resetting: {
    backgroundColor: "#ccc",
  },
  text: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  textResetting: {
    color: "#666",
  },
});
