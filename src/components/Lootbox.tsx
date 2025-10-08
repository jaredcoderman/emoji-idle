import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useGameStore } from "../store/gameStore";

export const Lootbox: React.FC = () => {
  const { lootbox, claimLootbox, hideLootbox } = useGameStore();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (lootbox.visible) {
      // Spawn animation - scale from 0 to 1
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();

      // Bounce animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Hide animation
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [lootbox.visible, scaleAnim, bounceAnim, pulseAnim]);

  const handlePress = () => {
    if (!lootbox.visible || !lootbox.reward) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Claim the reward
    claimLootbox();

    // Success haptic
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (!lootbox.visible) return null;

  const bounceTranslateY = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const sparkleRotation = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Sparkle effects */}
      <Animated.View
        style={[
          styles.sparkle1,
          {
            transform: [{ rotate: sparkleRotation }, { scale: pulseAnim }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.sparkle2,
          {
            transform: [{ rotate: sparkleRotation }, { scale: pulseAnim }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.sparkle3,
          {
            transform: [{ rotate: sparkleRotation }, { scale: pulseAnim }],
          },
        ]}
      />

      {/* Main lootbox */}
      <Animated.View
        style={[
          styles.lootboxContainer,
          {
            transform: [{ scale: scaleAnim }, { translateY: bounceTranslateY }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.lootbox}
          onPress={handlePress}
          activeOpacity={0.8}
        >
          <View style={styles.lootboxBody}>
            <Text style={styles.lootboxEmoji}>🎁</Text>
          </View>

          {/* Glow effect */}
          <Animated.View
            style={[
              styles.glow,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
        </TouchableOpacity>

        {/* Reward preview */}
        {lootbox.reward && (
          <View style={styles.rewardPreview}>
            <Text style={styles.rewardText}>Click to claim!</Text>
            <Text style={styles.rewardMessage}>{lootbox.reward.message}</Text>
          </View>
        )}
      </Animated.View>

      {/* Tap indicator */}
      <Animated.View
        style={[
          styles.tapIndicator,
          {
            transform: [{ scale: pulseAnim }],
            opacity: pulseAnim,
          },
        ]}
      >
        <Text style={styles.tapText}>👆 TAP</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  lootboxContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  lootbox: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#ff6b35",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#ff6b35",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 20,
  },
  lootboxBody: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#ff8c42",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#ff4757",
  },
  lootboxEmoji: {
    fontSize: 50,
    textAlign: "center",
  },
  glow: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255, 107, 53, 0.3)",
    zIndex: -1,
  },
  sparkle1: {
    position: "absolute",
    top: "20%",
    left: "15%",
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#ffd700",
  },
  sparkle2: {
    position: "absolute",
    top: "25%",
    right: "20%",
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#ffd700",
  },
  sparkle3: {
    position: "absolute",
    bottom: "30%",
    left: "25%",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#ffd700",
  },
  rewardPreview: {
    position: "absolute",
    top: -80,
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 200,
    alignItems: "center",
  },
  rewardText: {
    color: "#ffd700",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  rewardMessage: {
    color: "white",
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  tapIndicator: {
    position: "absolute",
    bottom: -60,
    backgroundColor: "rgba(255, 215, 0, 0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tapText: {
    color: "#333",
    fontSize: 12,
    fontWeight: "700",
  },
});
