import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { PrestigeUpgrade, useGameStore } from "../store/gameStore";
import { Confetti } from "./Confetti";

interface PrestigeUpgradeButtonProps {
  upgrade: PrestigeUpgrade;
}

export const PrestigeUpgradeButton: React.FC<PrestigeUpgradeButtonProps> = ({
  upgrade,
}) => {
  const { prestigePoints, buyPrestigeUpgrade } = useGameStore();
  const canAfford = prestigePoints >= upgrade.cost;
  const [showConfetti, setShowConfetti] = useState(false);

  const handlePress = () => {
    if (canAfford) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const success = buyPrestigeUpgrade(upgrade.id);
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setShowConfetti(true);
      }
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const getEffectText = () => {
    switch (upgrade.id) {
      case 1:
        return "+10% emoji generation";
      case 2:
        return "+25% tap multiplier";
      case 3:
        return "+50% idle generation";
      case 4:
        return "-10% upgrade costs";
      case 5:
        return "+100% prestige points";
      case 6:
        return "+200% emoji generation";
      case 7:
        return "+500% idle generation";
      case 8:
        return "+1000% all generation";
      default:
        return upgrade.description;
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.container, !canAfford && styles.disabled]}
        onPress={handlePress}
        disabled={!canAfford}
        activeOpacity={0.7}
      >
        <View style={styles.content}>
          <View style={styles.leftSection}>
            <Text style={styles.name}>{upgrade.name}</Text>
            <Text style={styles.description}>{getEffectText()}</Text>
            {upgrade.owned > 0 && (
              <Text style={styles.owned}>Owned: {upgrade.owned}</Text>
            )}
          </View>
          <View style={styles.rightSection}>
            <Text style={[styles.cost, !canAfford && styles.costDisabled]}>
              {upgrade.cost.toLocaleString()}
            </Text>
            <Text style={styles.emoji}>⭐</Text>
          </View>
        </View>
      </TouchableOpacity>
      <Confetti
        visible={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginVertical: 4,
    marginHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#ff9800",
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: "row",
    padding: 16,
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftSection: {
    flex: 1,
  },
  rightSection: {
    alignItems: "flex-end",
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  owned: {
    fontSize: 12,
    color: "#888",
    fontStyle: "italic",
  },
  cost: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ff9800",
    marginBottom: 4,
  },
  costDisabled: {
    color: "#999",
  },
  emoji: {
    fontSize: 20,
  },
});
