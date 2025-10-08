import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

interface ConfettiProps {
  visible: boolean;
  onComplete?: () => void;
}

export const Confetti: React.FC<ConfettiProps> = ({ visible, onComplete }) => {
  const confettiAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      // Start confetti animation
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Animate confetti falling
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }).start(() => {
        // Reset for next time
        confettiAnim.setValue(0);
        onComplete?.();
      });
    }
  }, [visible, confettiAnim, scaleAnim, onComplete]);

  if (!visible) return null;

  const confettiPieces = Array.from({ length: 20 }, (_, i) => {
    const colors = [
      "#ff6b6b",
      "#4ecdc4",
      "#45b7d1",
      "#f9ca24",
      "#f0932b",
      "#eb4d4b",
    ];
    const color = colors[i % colors.length];
    const delay = i * 50;
    const translateY = confettiAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [-50, 600],
    });
    const translateX = confettiAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, (Math.random() - 0.5) * 200],
    });
    const rotate = confettiAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ["0deg", "720deg"],
    });

    return (
      <Animated.View
        key={i}
        style={[
          styles.confetti,
          {
            backgroundColor: color,
            left: Math.random() * 100 + "%",
            transform: [
              { translateY },
              { translateX },
              { rotate },
              { scale: scaleAnim },
            ],
          },
        ]}
      />
    );
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {confettiPieces}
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
    zIndex: 1000,
  },
  confetti: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
